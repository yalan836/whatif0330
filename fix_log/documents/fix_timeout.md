# Fix Doubao Image Generation Timeout

## Goal
Resolve the "Upstream service timeout" error occurring during the Doubao image generation test.

## Analysis
*   **Error Meaning**: The "Upstream service timeout" error typically means the request took longer than the default timeout configured in the proxy server or the frontend fetch call.
*   **Context**: Image generation, especially at high resolutions (2048x2048) with high-quality models (like Doubao/Ark), is computationally expensive and can take significantly longer than simple text generation—often 10-30 seconds or more.
*   **Potential Causes**:
    1.  **Frontend Timeout**: The browser's `fetch` doesn't have a default timeout, but if there's any wrapper, it might be aborting.
    2.  **Backend Proxy Timeout**: The Vite development server proxy or the custom `server.ts` proxy likely has a default timeout (often 30s or 60s) which might be too short for this specific model.
    3.  **Vite Proxy Config**: If using Vite's built-in proxy, it defaults to `http-proxy` which has timeouts.

## Implementation Steps

### 1. Check & Modify `server.ts` (Backend Proxy)
*   The project uses a custom `server.ts`. We need to inspect how the proxy is set up.
*   **Action**: Increase the timeout for the proxy middleware or the `fetch` call within the proxy route.
*   If using `express-http-proxy` or similar, look for `timeout` or `proxyReqOptDecorator`.
*   If using raw `fetch` or `axios` in the backend route, ensure the timeout is set to at least **60-120 seconds**.

### 2. Check `vite.config.ts`
*   If the frontend request goes through Vite's proxy (e.g., `/api/...`), we need to ensure Vite's `proxy` configuration has a sufficient `proxyTimeout`.
*   **Action**: Set `proxyTimeout: 120000` (2 minutes) in the proxy config for `/api`.

### 3. Verify `src/services/aiService.ts`
*   Ensure the frontend `fetch` call doesn't have a custom `AbortSignal` with a short timeout. (Currently, it looks like a standard fetch, which should be fine, but we'll double-check).

## Expected Outcome
The image generation request will be allowed to run for up to 2 minutes, giving the Doubao model enough time to complete the high-resolution generation without timing out.
