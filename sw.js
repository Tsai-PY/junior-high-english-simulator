/**
 * 國中英文互動教學模擬系統 - PWA Service Worker
 * 策略：App Shell 採用 Network-First（連線時自動取得最新版本，離線時自動讀取快取）
 *       Google Gemini API / WebSocket 請求不經快取直接連線
 */

const CACHE_NAME = "jh-english-sim-v5";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./vocab_backbone.js",
  "./app.js",
  "./questions.js",
  "./manifest.json",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Google API 或外部字體不攔截快取失敗
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
  );
});
