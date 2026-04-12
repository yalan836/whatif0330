# Fix Model/Endpoint ID Mismatch for Doubao and DeepSeek

## Goal
Resolve the connection test failures where:
1.  **Doubao (Image)**: Fails because it's trying to use the default Gemini model name (`gemini-2.5-flash-image`) as a Doubao Endpoint ID.
2.  **DeepSeek (LLM)**: Fails with "Model Not Exist", implying the default or configured model name is incorrect for the DeepSeek API.

## Analysis
*   **Doubao Issue**: The `testConnection` function uses this logic:
    ```typescript
    const imageModel = settings.imageModel || settings.imageEndpointId || API_CONFIG.MODELS.SCENE_IMAGE;
    ```
    In `App.tsx`, `settings.imageModel` defaults to `'gemini-2.5-flash-image'`. Even if the user enters a valid Endpoint ID in the `imageEndpointId` field, the code prioritizes `settings.imageModel` (which holds the Gemini string), sending that to Doubao, causing the "NotFound" error.
*   **DeepSeek Issue**: The user might be using a generic "deepseek-chat" model name, but the specific API endpoint or account might require "deepseek-coder" or similar. Or, the `testConnection` might be defaulting to a value that doesn't exist.

## Implementation Steps

### 1. Modify `src/services/aiService.ts`
*   **Logic Correction**: Update the precedence logic for `imageModel`.
    *   If `settings.imageProvider === 'doubao'`, prioritize `settings.imageEndpointId`.
    *   Only fall back to `settings.imageModel` if it looks like an endpoint ID (e.g., starts with `ep-`).
    *   **Proposed Logic**:
        ```typescript
        let imageModel = settings.imageModel;
        if (settings.imageProvider === 'doubao') {
             // Prioritize explicit endpoint ID, otherwise use model if provided, strictly avoid internal defaults if possible
             imageModel = settings.imageEndpointId || settings.imageModel; 
        } else {
             imageModel = settings.imageModel || API_CONFIG.MODELS.SCENE_IMAGE;
        }
        ```

### 2. Modify `src/App.tsx` (UI Improvements)
*   **Clear Defaults**: When the user switches the Image Provider to 'doubao', clear the `imageModel` field (or set it to empty) so it doesn't carry over the Gemini default.
*   **Endpoint ID Input**: Ensure the "Endpoint ID" input updates `imageEndpointId` in the state correctly.
*   **DeepSeek Model**: Check the default model for DeepSeek. It currently defaults to `deepseek-chat`. Ensure this is what the user intends, or allow them to clear/change it easily.

### 3. Verify `src/config/apiConfig.ts`
*   Check if `API_CONFIG.MODELS.SCENE_IMAGE` is indeed the Gemini string causing the issue.

## Expected Outcome
*   **Doubao**: The request will use the user-entered `ep-xxxx` ID instead of `gemini-2.5-flash-image`.
*   **DeepSeek**: The error message will guide the user to check their model name (we can't "fix" a wrong model name if the API rejects it, but we can ensure we aren't sending a garbage default).
