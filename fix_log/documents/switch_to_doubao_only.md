# Switch Image Model to Doubao Only

## Goal
1.  **Remove Gemini Image Model**: Completely remove support and configuration for Gemini image generation.
2.  **Update Doubao Implementation**:
    *   Use **Model Name** (e.g., `doubao-seedream-5-0-260128`) instead of Endpoint ID.
    *   Update the API call structure to match the provided OpenAI-compatible example.
    *   Hardcode or configure the specific Doubao API Key: `97a1de76-8a0c-4a22-b9b3-daa9618fbb9a`.
    *   Use `size="2048x2048"` (mapping "2K" to standard resolution).

## Analysis
*   **Current State**: The app supports both Gemini and Doubao for images, with Doubao previously using an Endpoint ID concept.
*   **New Requirement**: Only Doubao is needed. The user provided a specific API Key and Model Name. The "Endpoint ID" field in the UI is now redundant or should be repurposed as "Model Name".
*   **API Client**: The example uses `OpenAI` client. Since we are in a browser/frontend environment (React), we should continue using `fetch` but adapt the payload to match the OpenAI `images.generate` endpoint structure, which our current implementation already closely mimics (POST to `/api/v3/images/generations`).

## Implementation Steps

### 1. Modify `src/config/apiConfig.ts`
*   Update `MODELS.SCENE_IMAGE` to `doubao-seedream-5-0-260128`.
*   Remove `MODELS.IMAGE` (Gemini).
*   Add a constant for the new Doubao API Key (or set it as a default if not in env).

### 2. Modify `src/types.ts` (if needed)
*   Check if `ApiSettings` needs cleanup (remove `imageProvider` choice if we only support one, or just lock it to 'doubao').

### 3. Modify `src/App.tsx` (UI)
*   **Remove Provider Toggle**: Remove the buttons to switch between Gemini and Doubao for images. Hardcode/Default to Doubao.
*   **Update Input Label**: Change "Endpoint ID" to "Model Name" (or hide it if we hardcode the model). Given the user said "model=模型名称", it implies we might want to let them input it, or default to the one provided. Let's default to `doubao-seedream-5-0-260128` but allow editing if they want.
*   **Remove Gemini Logic**: Remove any UI logic related to Gemini image settings.

### 4. Modify `src/services/aiService.ts`
*   **`generateImage`**:
    *   Remove Gemini fallback logic.
    *   Update the payload construction.
    *   Ensure `model` parameter uses the model name, not endpoint ID.
    *   Use the provided API Key `97a1de76-8a0c-4a22-b9b3-daa9618fbb9a`.
*   **`testConnection`**:
    *   Remove Gemini image test.
    *   Update Doubao test to use the new model name and key.

## Verification
*   Test image generation with the new settings.
