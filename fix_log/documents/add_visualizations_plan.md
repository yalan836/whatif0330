# Plan: Add Visualizations to PPT_OUTLINE.md

This plan outlines the steps to inject specific visualization placeholders (Mermaid diagrams and SVG references) into `PPT_OUTLINE.md` based on real project data found in `FINAL_ANALYSIS.md`.

## 1. Analysis of Requirements
- **Goal**: Add "Visualizations/Architecture Diagrams" to the PPT outline based on *real data*.
- **Sources**: `FINAL_ANALYSIS.md` contains Mermaid charts for:
  - System Response Time Distribution (Bar Chart).
  - Context Window Growth (Line Chart).
  - Execution Gantt Chart (Parallel Processing).
  - Reliability Breakdown (Pie Chart).

## 2. Visualization Injection Strategy
- **Slide 4 (System Architecture)**:
  - Add a **Mermaid Flowchart** representing the "User -> Proxy -> Parallel Processing -> State Update" flow.
  - *Data Source*: The architecture description in `INTERIM_REPORT.md` and `server.ts` logic.
- **Slide 8 (Metrics & Monitoring)**:
  - Add **Mermaid Charts** directly from `FINAL_ANALYSIS.md`:
    - `xychart-beta` (Response Time).
    - `gantt` (Parallel Processing).
    - `pie` (Reliability).
- **Slide 6 (ASCII Map)**:
  - Mention inserting a screenshot of the actual D3 map (since I cannot generate an image file, I will add a placeholder instruction with a text-based representation if possible, or just the instruction).

## 3. Drafting the Content
- **Architecture Diagram (Slide 4)**:
  ```mermaid
  graph LR
      User[User Input] --> Proxy[Node.js Proxy]
      Proxy -->|Text Request| DeepSeek[DeepSeek LLM]
      Proxy -->|Image Request| Doubao[Doubao Image Gen]
      DeepSeek -->|JSON| State[State Machine]
      Doubao -->|URL| UI[Frontend UI]
      State -->|Update| UI
      State -->|Sync| Map[ASCII Map]
  ```
- **Performance Charts (Slide 8)**:
  - Copy the exact Mermaid code from `FINAL_ANALYSIS.md`.

## 4. Execution Steps
1.  **Read** `PPT_OUTLINE.md`.
2.  **Inject** the Mermaid code blocks into the corresponding slides (Slide 4 and Slide 8).
3.  **Verify** that the data matches `FINAL_ANALYSIS.md` (e.g., 24.8s response time).

## 5. Final Output
- Updated `PPT_OUTLINE.md` with embedded Mermaid diagrams.
