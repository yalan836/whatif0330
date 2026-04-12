# Plan: Enhance PPT Outline

This plan outlines the steps to add specific slides to `PPT_OUTLINE.md` based on the user's "3 Core Dimensions" request: Evaluation Strategy, System Architecture Enhancement, and Ethics/Risk Management.

## 1. Analysis of Requirements
- **Evaluation Strategy (New Slide)**: Add Quantitative (Engagement Metrics) and Qualitative (SUS/Interviews) methods.
- **System Architecture (Enhance Slide 4)**: Explicitly mention "Data Consistency" and "Source of Truth" (Global State Store) syncing LLM and Map.
- **Ethics & Risk Management (New Slide)**: Address Content Safety (Gemini settings + custom filters) and API Risks (retry logic).

## 2. Content Injection Strategy
- **Slide 4 (Architecture)**:
  - Add bullet: "**Data Consistency**: Global State Store as the Single Source of Truth, enforcing synchronization between LLM narrative logic and ASCII map rendering."
- **New Slide 8 (was 8, shift others down)**: "**多维评估策略 (Evaluation Strategy)**"
  - **Quantitative**: User Engagement Metrics (decision time, turn count) tracked via `MetricsCollector`.
  - **Qualitative**: SUS (System Usability Scale) & Semi-structured Interviews for immersion feedback.
- **New Slide 11 (was 10, shift others down)**: "**伦理考量与风险管理 (Ethics & Risk Management)**"
  - **Content Safety**: Gemini built-in safety + Custom Keyword Filtering (e.g., "hacker" -> "tech expert").
  - **API Risks**: Dependency management via Exponential Backoff and Local Caching.

## 3. Restructuring the Slide Order
- **Part 1 & 2**: Slides 1-4 (Slide 4 enhanced).
- **Part 3**: Slides 5-7.
- **Part 4 (Quality & Evaluation)**:
  - Slide 8: System Logs (Existing)
  - Slide 9 (New): Evaluation Strategy (User Engagement + SUS).
- **Part 5 (Results & Challenges)**:
  - Slide 10: Milestones (Existing)
  - Slide 11: Challenges (Existing) -> Move Ethics here? Or make Ethics a new Slide 12.
  - *Decision*: Insert Ethics as **Slide 12** before Roadmap.
- **Part 6 (Future)**: Slide 13 (Roadmap), Slide 14 (Conclusion).

## 4. Execution Steps
1.  **Read** current `PPT_OUTLINE.md`.
2.  **Rewrite** the file to include the new slides and enhanced points.
    - **Slide 4**: Add "Source of Truth" point.
    - **Insert Slide 9**: Evaluation Strategy.
    - **Insert Slide 12**: Ethics & Risk Management.
    - **Renumber** subsequent slides.
3.  **Verify** against the user's specific request for "User Engagement Metrics", "SUS", "Source of Truth", and "Content Safety".

## 5. Final Output
- Updated `PPT_OUTLINE.md` with 14+ slides.
