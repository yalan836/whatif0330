# Tasks

- [ ] Task 1: Update `server.ts` to include DeepSeek proxy
    - [ ] SubTask 1.1: Add `/api/deepseek/chat` route.
    - [ ] SubTask 1.2: Implement `fetch` with 180s timeout and AbortController.
    - [ ] SubTask 1.3: Add retry logic (3 retries with exponential backoff) for 5xx errors or network failures.
- [ ] Task 2: Update `src/services/aiService.ts` to use the new proxy
    - [ ] SubTask 2.1: Modify `callAI` for `provider === 'deepseek'` to fetch `/api/deepseek/chat`.
    - [ ] SubTask 2.2: Ensure error handling captures proxy errors correctly.
    - [ ] SubTask 2.3: Update `testConnection` to also use the proxy or maintain direct check (Proxy preferred for consistency).

# Task Dependencies
- Task 2 depends on Task 1 (Backend must be ready before Frontend switch).
