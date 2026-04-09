# Fix Connection Test Error Handling and Routing Verification

## Goal
Diagnose why the connection test fails with `[object Object]`, identify whether the LLM or Image model is failing, and ensure requests are routed to the correct providers (DeepSeek/Doubao) without accidentally defaulting to Gemini.

## Analysis
1.  **`[object Object]` Error**: The current error handling in `testConnection` (or where it's called) likely attempts to cast an error object directly to a string, resulting in `[object Object]`. We need to extract the actual error message or JSON-stringify the object.
2.  **Ambiguous Failure**: The user doesn't know *which* connection failed (LLM or Image). We need to separate these tests and report specific errors for each.
3.  **Model Routing**: We need to verify that `testConnection` strictly respects the selected provider and doesn't fallback to Gemini during the *test* phase (fallbacks might be acceptable in production, but a test should verify the specific configuration).

## Implementation Steps

### 1. Modify `src/services/aiService.ts`
*   Refactor `testConnection` to independently test the LLM and the Image provider.
*   **Step 1.1**: Add specific try/catch blocks for the LLM test. If it fails, return `{ success: false, message: "LLM Connection Failed: " + errorDetails }`.
*   **Step 1.2**: Add specific try/catch blocks for the Image test. If it fails, return `{ success: false, message: "Image Connection Failed: " + errorDetails }`.
*   **Step 1.3**: Ensure `errorDetails` is properly formatted (checking for `error.message`, `error.error.message`, or `JSON.stringify(error)`).
*   **Step 1.4**: Verify that no "fallback to Gemini" logic exists inside `testConnection`. It should only test the configured provider.

### 2. Check `src/App.tsx` (UI Layer)
*   **Step 2.1**: Review the `handleTestConnection` (or equivalent) button click handler.
*   **Step 2.2**: Ensure the alert or notification displays the returned `message` field directly.

### 3. Check `server.ts` (Backend Proxy)
*   **Step 3.1**: Verify the `/api/doubao/images/generations` endpoint.
*   **Step 3.2**: Ensure that if the upstream Doubao API returns an error (e.g., 401 Unauthorized), the proxy forwards the JSON body correctly so the frontend can parse the specific error message.

### 4. Verification
*   Run the dev server.
*   The user (or I) can trigger the test again. The error message should now be explicit (e.g., "Image Connection Failed: 401 Unauthorized...").

## Expected Outcome
The user will see a clear error message indicating exactly which service failed and why, eliminating the `[object Object]` confusion and confirming whether the correct model was targeted.
