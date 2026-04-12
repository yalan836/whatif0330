# Fix Double System Prompt and Optimize Connection Plan

## Context
User analysis of logs revealed:
1.  **Double System Prompt**: The `messages` array sent to DeepSeek contains two system messages (one from `gameState.history` and one constructed in `callAI`). This causes token bloat.
2.  **Timeout**: High token count pushes response time over 30s.
3.  **Race Condition**: Concurrent requests are saturating connections (addressed partially in previous step, but optimization is still needed).

## Goal
Optimize the API payload construction to ensure a lightweight, single-system-prompt request that executes quickly and reliably.

## Implementation Steps

### Step 1: Modify `src/services/aiService.ts`
- **Filter System Messages**: In `callAI` (specifically for DeepSeek, but applicable to Gemini too), filter out any messages with `role: 'system'` from the input `messages` array before usage.
- **Strict History Truncation**: Change the history slice from `slice(-10)` to `slice(-6)` as suggested by the user to further reduce token count and latency.
- **Payload Construction**: Ensure the final `apiMessages` array consists of exactly:
  1.  One `system` message (the current `systemInstruction`).
  2.  The last 6 non-system messages from history.

### Step 2: Verification
- **Code Review**: Double-check `src/App.tsx` to ensure `gameState.history` is not accumulating other unexpected data. (Previous analysis showed it only initializes with one system message).
- **Log Verification**: After applying the fix, the `debug_connection_trace` in the logs should show:
  - `messages_stats`: `{"system": 1, ...}` (only 1 system message).
  - `system_len`: Should be stable (~2000 chars), not jumping to 6000+.
  - `duration_ms`: Should drop significantly (target < 20s).

## Expected Outcome
- `system_instruction_length` stabilizes.
- Response time drops below timeout thresholds.
- "Double System" anomaly in logs disappears.
