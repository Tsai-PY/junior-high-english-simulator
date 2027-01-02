/**
 * 國中英文互動教學模擬系統 — Cloudflare Workers 安全後端代理
 *
 * 職責：
 * 1. 所有 Google Gemini API Key 僅存於 Cloudflare Worker Secret（env.GEMINI_API_KEY），絕不進入前端或 GitHub。
 * 2. 提供 CORS 白名單保護（僅允許 GitHub Pages 與本機開發來源）。
 * 3. 代理手寫辨識（POST /api/handwriting）並搭配 Cache API 快取重複辨識以節省配額。
 * 4. 代理 Gemini Live 即時語音 WebSocket（GET /api/live），前端完全看不到 API Key。
 * 5. 提供健康檢查端點（GET /api/health）回報後端與 Secret 是否就緒。
 */

const DEFAULT_ALLOWED_ORIGINS = [
  "https://tsai-py.github.io",
  "http://localhost:8000",
  "http://localhost:8080",
  "http://localhost:3000",
  "http://127.0.0.1:8000",
  "http://127.0.0.1:8080",
  "http://127.0.0.1:3000"
];

const HANDWRITING_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-4-argon",
  "gemini-4-hydrogen",
  "gemini-4-neon"
];

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB

function getAllowedOrigins(env) {
  if (env.ALLOWED_ORIGINS && typeof env.ALLOWED_ORIGINS === "string") {
    return env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return DEFAULT_ALLOWED_ORIGINS;
}

function isOriginAllowed(origin, env) {
  if (!origin) return false;
  const allowed = getAllowedOrigins(env);
  return allowed.includes(origin);
}

function buildCorsHeaders(origin, env) {
  const headers = new Headers({
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  });
  if (origin && isOriginAllowed(origin, env)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  return headers;
}

function jsonResponse(payload, status, origin, env, extraHeaders = {}) {
  const headers = buildCorsHeaders(origin, env);
  headers.set("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(extraHeaders)) {
    headers.set(k, v);
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function extractInteractionText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text;
  }
  if (Array.isArray(data?.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (step.type === "model_output" && Array.isArray(step.content)) {
        const texts = step.content.filter((c) => c.type === "text" && c.text).map((c) => c.text);
        if (texts.length) return texts.join("");
      }
    }
  }
  if (Array.isArray(data?.outputs)) {
    const texts = data.outputs.filter((c) => c.type === "text" && c.text).map((c) => c.text);
    if (texts.length) return texts.join("");
  }
  return "";
}

async function handleHandwriting(request, env, ctx, origin) {
  if (origin && !isOriginAllowed(origin, env)) {
    return jsonResponse({ error: "Origin not allowed" }, 403, origin, env);
  }

  if (!env.GEMINI_API_KEY) {
    return jsonResponse(
      {
        error: "Cloudflare 後端尚未設定 GEMINI_API_KEY Secret，請管理員至 Cloudflare Dashboard 新增環境變數。"
      },
      503,
      origin,
      env
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "圖片檔案過大，請縮小手寫範圍後再試。" }, 413, origin, env);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400, origin, env);
  }

  const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64.trim() : "";
  const mimeType = body?.mimeType === "image/png" ? "image/png" : "image/jpeg";
  if (!imageBase64 || imageBase64.length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Missing or invalid imageBase64" }, 400, origin, env);
  }

  // 以圖片雜湊建立 Cache API 快取鍵，避免相同筆跡重複消耗 Gemini 配額
  const cache = caches.default;
  const imgHash = await sha256Hex(`${mimeType}:${imageBase64}`);
  const cacheKey = new Request(`https://cache.english-sim.internal/handwriting/${imgHash}`, {
    method: "GET"
  });
  const cachedRes = await cache.match(cacheKey);
  if (cachedRes) {
    const cachedData = await cachedRes.json();
    console.log(JSON.stringify({ event: "handwriting_cache_hit", imgHash: imgHash.slice(0, 12) }));
    return jsonResponse(cachedData, 200, origin, env, { "X-Cache": "HIT" });
  }

  const preferred =
    typeof body?.preferredModel === "string" && HANDWRITING_MODELS.includes(body.preferredModel)
      ? body.preferredModel
      : "gemini-3.5-flash-lite";
  const candidates = Array.from(new Set([preferred, ...HANDWRITING_MODELS]));

  const prompt =
    "Transcribe the handwritten English letters verbatim. Do NOT fix spelling mistakes (e.g. freind -> freind). If written on two lines, join top-to-bottom with a single space. Output JSON only.";
  const responseSchema = {
    type: "object",
    properties: {
      recognized_text: {
        type: "string",
        description: "Exact handwritten English text without auto-correcting spelling."
      }
    },
    required: ["recognized_text"]
  };

  let lastError = "Google AI 目前暫時繁忙，請稍後再試";
  let lastStatus = 502;

  for (const modelName of candidates) {
    const upstreamRes = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        model: modelName,
        store: false,
        input: [
          { type: "text", text: prompt },
          { type: "image", data: imageBase64, mime_type: mimeType }
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema
        }
      })
    });

    if (upstreamRes.ok) {
      const data = await upstreamRes.json();
      const rawText = extractInteractionText(data);
      if (!rawText) {
        lastError = "Google AI 未回傳可解析的結果";
        lastStatus = 502;
        continue;
      }
      const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      const parsed = JSON.parse(cleaned);
      const resultPayload = {
        recognized_text: String(parsed.recognized_text || "").trim(),
        model: modelName
      };

      // 快取 10 分鐘（不阻塞回應）
      ctx.waitUntil(
        cache.put(
          cacheKey,
          new Response(JSON.stringify(resultPayload), {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=600"
            }
          })
        )
      );

      console.log(JSON.stringify({ event: "handwriting_ok", model: modelName }));
      return jsonResponse(resultPayload, 200, origin, env, { "X-Cache": "MISS" });
    }

    lastStatus = upstreamRes.status;
    const errText = await upstreamRes.text();
    lastError = `HTTP ${upstreamRes.status} (${modelName}) - ${errText.slice(0, 200)}`;
    console.warn(JSON.stringify({ event: "handwriting_retry", model: modelName, status: upstreamRes.status }));

    if (upstreamRes.status === 503 || upstreamRes.status === 429 || upstreamRes.status === 500) {
      continue;
    }
    break;
  }

  return jsonResponse({ error: lastError }, lastStatus >= 400 ? lastStatus : 502, origin, env);
}

async function handleLiveWebSocket(request, env, origin) {
  if (origin && !isOriginAllowed(origin, env)) {
    return new Response("Forbidden origin", { status: 403 });
  }

  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
    return new Response("Expected Upgrade: websocket", { status: 426 });
  }

  if (!env.GEMINI_API_KEY) {
    return new Response("Cloudflare GEMINI_API_KEY secret is not configured", { status: 503 });
  }

  const upstreamUrl =
    "https://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent" +
    `?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  const upstreamRes = await fetch(upstreamUrl, {
    headers: {
      Upgrade: "websocket"
    }
  });

  const upstreamWs = upstreamRes.webSocket;
  if (!upstreamWs) {
    console.error(JSON.stringify({ event: "live_upstream_failed", status: upstreamRes.status }));
    return new Response(`Upstream Gemini Live connection failed (${upstreamRes.status})`, { status: 502 });
  }

  const pair = new WebSocketPair();
  const [clientWs, serverWs] = Object.values(pair);

  serverWs.accept();
  upstreamWs.accept();

  const safeClose = (ws, code, reason) => {
    try {
      const validCode = typeof code === "number" && code >= 1000 && code <= 4999 && code !== 1005 && code !== 1006 ? code : 1000;
      ws.close(validCode, String(reason || "").slice(0, 120));
    } catch {
      // ignore already closed
    }
  };

  serverWs.addEventListener("message", (event) => {
    try {
      upstreamWs.send(event.data);
    } catch {
      safeClose(upstreamWs, 1011, "Forward error");
    }
  });

  upstreamWs.addEventListener("message", (event) => {
    try {
      serverWs.send(event.data);
    } catch {
      safeClose(serverWs, 1011, "Forward error");
    }
  });

  serverWs.addEventListener("close", (event) => {
    safeClose(upstreamWs, event.code, event.reason);
  });

  upstreamWs.addEventListener("close", (event) => {
    safeClose(serverWs, event.code, event.reason);
  });

  serverWs.addEventListener("error", () => safeClose(upstreamWs, 1011, "Client WS error"));
  upstreamWs.addEventListener("error", () => safeClose(serverWs, 1011, "Upstream WS error"));

  console.log(JSON.stringify({ event: "live_proxy_connected" }));
  return new Response(null, { status: 101, webSocket: clientWs });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: buildCorsHeaders(origin, env) });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return jsonResponse(
        {
          ok: true,
          service: "english-sim-api",
          aiReady: Boolean(env.GEMINI_API_KEY),
          endpoints: ["/api/health", "/api/handwriting", "/api/live"]
        },
        200,
        origin,
        env,
        { "Cache-Control": "no-store" }
      );
    }

    if (url.pathname === "/api/handwriting" && request.method === "POST") {
      return handleHandwriting(request, env, ctx, origin);
    }

    if (url.pathname === "/api/live" && request.method === "GET") {
      return handleLiveWebSocket(request, env, origin);
    }

    return jsonResponse({ error: "Not Found" }, 404, origin, env);
  }
};
