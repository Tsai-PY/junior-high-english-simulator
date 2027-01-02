# Cloudflare Workers 後端代理（english-sim-api）

本目錄為「國中英文互動教學模擬系統」的 Cloudflare Workers 安全後端代理，將 Google Gemini API Key 完整隔離於 Cloudflare 環境變數（Secret）中，避免任何金鑰進入前端程式碼或公開 GitHub Repository。

## 端點說明
- `GET /api/health`：檢查後端連線與 `GEMINI_API_KEY` 是否已設定。
- `POST /api/handwriting`：代理 iPad 手寫英文辨識（Gemini Interactions API + Cache API 10 分鐘快取）。
- `GET /api/live`：代理 Gemini Live（`gemini-3.8-live`）即時語音 WebSocket。

## 設定 Google Gemini API Key（只需設定一次，絕不寫進程式碼）

### 方法 A：Cloudflare Dashboard（推薦，最直覺）
1. 前往 Cloudflare Dashboard → **Workers & Pages** → 點選 **`english-sim-api`**。
2. 切換到 **Settings** → **Variables and Secrets** → 點 **Add**。
3. Type 選擇 **Secret**，Variable name 填入 **`GEMINI_API_KEY`**，Value 貼上你的 `AIzaSy...` 金鑰後儲存。
4. 回到 GitHub Pages 網站重新整理，右上角狀態燈會自動轉綠並顯示「Cloudflare AI 已就緒」。

### 方法 B：使用 Wrangler CLI
```bash
npx wrangler secret put GEMINI_API_KEY --name english-sim-api
```
