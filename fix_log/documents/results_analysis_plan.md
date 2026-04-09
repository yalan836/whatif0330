# Update Final Analysis with Data Visualization Plan

## Goal

Update `FINAL_ANALYSIS.md` with comprehensive data analysis from `run_logs`, including data visualization (Mermaid charts) and detailed alignment with research goals.

## Analysis of Available Data

Source: `run_logs/*.jsonl`
Metrics to extract:

1. **Response Times**: DeepSeek (Text) vs Doubao (Image) across sessions.
2. **Success Rates**: API calls (200 OK vs errors), JSON parsing success, Image generation success.
3. **Token Usage**: Input/Output tokens for DeepSeek.
4. **Game Stats**: HP changes, Map node growth (from `game_interaction` logs).

## Implementation Steps

### 1. Data Extraction (Mental or Scratchpad)

* Scan `session_8a9z15zsnvf.jsonl` (Successful long run).

* Scan `session_xlcsfzv3jbd.jsonl` (Long run with disconnects).

* Scan `session_8fj3j5qwemu.jsonl` (Early sensitive content issues).

* Aggregate stats: Average Latency, Max Latency, Error Counts.

### 2. Visualization Strategy (Mermaid)

We will embed Mermaid diagrams directly into the Markdown to serve as "data visualization pictures".

* **Pie Chart**: Success vs Failure rates (API, JSON, Image).

* **Bar Chart**: Average Response Time Comparison (DeepSeek vs Doubao).

* **Line Chart**: Token Usage Trend over turns (showing context window growth).

* **Gantt Chart**: (Already exists, will refine) Parallel execution of Text/Image.

### 3. Document Structure Update (`FINAL_ANALYSIS.md`)

#### Section 1: Project Outcomes (项目成果展示)

* **Text**: Summary of the dual-model engine.

* **Visuals**:

  * *Chart 1*: "System Response Time Distribution" (Bar Chart).

  * *Chart 2*: "Context Window Growth" (Line Chart of Token Usage).

#### Section 2: Analysis vs Research Goals (关联性分析)

* **RQ1 (Numerical Referee)**: Evidence from logs (HP updates, violation detection).

* **RQ2 (Immersion)**: Evidence of Image/Text alignment (Prompt injection).

* **RQ3 (Real-time vs Quality)**: Analysis of async generation impact.

#### Section 3: Success Rates (成功率)

* **Text**: Detailed statistics.

* **Visuals**:

  * *Chart 3*: "System Reliability Breakdown" (Pie Chart).

### 4. Verification

* Ensure all data points cited in text match the `run_logs`.

* Verify Mermaid syntax is correct.

## Execution

* Read logs to get precise numbers.

* Rewrite `FINAL_ANALYSIS.md`.

