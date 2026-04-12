# DeepSeek Connectivity Optimization Spec

## Why
Analysis of recent run logs (`run_logs/game_metrics.jsonl`) reveals significant latency issues with DeepSeek API calls.
*   **Average Duration**: DeepSeek calls often exceed 30s (e.g., 38s, 44s, 43s), which is dangerously close to or exceeding standard timeouts.
*   **Trend**: Latency tends to increase as the session progresses (31s -> 38s -> 44s), suggesting context size accumulation might be a factor, although token counts (3586 input) are well within DeepSeek V3's limit (128k).
*   **Connection Instability**: The user reports "disconnects", likely due to client-side timeouts before the API returns.

## What Changes
- **Backend Proxy for DeepSeek**: Move DeepSeek API calls from frontend (`aiService.ts`) to backend (`server.ts`) to leverage server-side stability and extended timeouts, similar to how Doubao is handled.
- **Timeout Extension**: Configure the proxy with a generous timeout (e.g., 180s) to accommodate DeepSeek's slower inference during high load.
- **Retry Mechanism**: Implement a robust retry strategy with exponential backoff on the server-side to handle transient 500/502 errors or network blips.
- **Token Optimization**: Review and slightly optimize the System Prompt or context pruning strategy to reduce input token load if possible (optional, but recommended).

## Impact
- **Affected specs**: None directly, but improves "System Reliability".
- **Affected code**:
    - `src/services/aiService.ts`: Remove direct `fetch` to DeepSeek; point to new `/api/deepseek/chat` endpoint.
    - `server.ts`: Add `/api/deepseek/chat` route with proxy logic and timeout handling.

## ADDED Requirements
### Requirement: Server-side DeepSeek Proxy
The system SHALL provide a `/api/deepseek/chat` endpoint that forwards requests to `https://api.deepseek.com/chat/completions`.

#### Scenario: Slow Response
- **WHEN** DeepSeek API takes > 60s to respond
- **THEN** The proxy SHALL wait up to 180s without closing the connection.

#### Scenario: Network Error
- **WHEN** DeepSeek API returns 5xx or connection fails
- **THEN** The proxy SHALL automatically retry up to 3 times before returning an error to the frontend.

## MODIFIED Requirements
### Requirement: AI Service DeepSeek Integration
The frontend `callAI` function for DeepSeek provider SHALL use the local proxy instead of direct external fetch.
