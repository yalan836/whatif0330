# DeepSeek System Prompt & Request Race Condition Fix Spec

## Why
Analysis of the latest run logs (`run_logs/session_mpcr4r6fu1s.jsonl`) reveals two critical issues causing DeepSeek to disconnect/timeout after the 3rd turn:
1.  **System Prompt Explosion**: `system_instruction_length` jumps from ~2000 to ~6000+ characters by the second turn. This suggests the system prompt is accumulating data (likely history or state) redundantly, leading to massive input tokens and slow processing.
2.  **Request Race Condition**: Image generation requests are firing and stacking up before previous ones complete, causing connection pool exhaustion and blocking subsequent text requests.

## What Changes
- **System Prompt Optimization**: Refactor `App.tsx` to ensure the `systemPrompt` constructed in `handleAction` is clean and does not unintentionally include the entire chat history which is already passed separately.
- **Strict Request Locking**: Implement a robust locking mechanism in `App.tsx` to prevent *any* new action (text or image) until *both* the text response and the subsequent image generation are fully complete.
- **Sequential Execution**: Ensure image generation is strictly sequential to text generation and that the UI remains "loading" until the image promise resolves or fails.

## Impact
- **Affected specs**: "System Reliability"
- **Affected code**: `src/App.tsx` (handleAction, system prompt construction).

## ADDED Requirements
### Requirement: Atomic Turn Execution
The system SHALL NOT accept new user input until the current turn's text generation AND image generation (if applicable) are both finished.

#### Scenario: Turn Completion
- **WHEN** User clicks an action
- **THEN** The UI disables input.
- **THEN** Text generation completes.
- **THEN** Image generation starts.
- **THEN** Image generation completes (success or fail).
- **THEN** The UI enables input.

## MODIFIED Requirements
### Requirement: System Prompt Construction
The `systemPrompt` passed to `callAI` SHALL contain only the current static rules and state snapshot, and SHALL NOT duplicate the conversation history (which `callAI` already appends).

## REMOVED Requirements
### Requirement: Async Background Image
**Reason**: "Background" image generation was causing race conditions where users could click next before the previous image finished, clogging the network.
**Migration**: Image generation becomes a blocking step (part of the "Loading..." state) to ensure connection stability.
