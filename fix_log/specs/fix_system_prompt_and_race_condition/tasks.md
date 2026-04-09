# Tasks

- [ ] Task 1: Fix System Prompt Construction in `App.tsx`
    - [ ] SubTask 1.1: Review `handleAction` and `startGame` to ensure `systemPrompt` string literal doesn't inadvertently include large objects like full `history`.
    - [ ] SubTask 1.2: Ensure `callAI` is receiving a clean system prompt and separate message history.

- [ ] Task 2: Implement Strict Sequential Execution in `App.tsx`
    - [ ] SubTask 2.1: Modify `handleAction` to `await` the image generation promise.
    - [ ] SubTask 2.2: Ensure `isLoading` state remains `true` until the image generation finishes (or errors).
    - [ ] SubTask 2.3: Remove "background" image generation logic; make it part of the main flow.

- [ ] Task 3: Token Monitoring (Optional but recommended)
    - [ ] SubTask 3.1: Check `aiService.ts` to verify `history` message count is strictly limited (already done in previous step, just verify).

# Task Dependencies
- Task 2 depends on Task 1.
