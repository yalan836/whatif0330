# Plan: Generate New Visualization Charts from Log Data

This plan outlines the steps to extract new metrics from `run_logs` and generate fresh SVG visualizations for the Research Methodology section, replacing the pre-existing charts.

## 1. Data Extraction & Analysis
- **Source**: `run_logs/game_metrics.jsonl` (and other session logs).
- **Metric 1: System Response Time Distribution (Box Plot / Scatter)**
  - Extract `duration_ms` for `deepseek-text` and `doubao-image` across all sessions.
  - Calculate min, max, median, and quartiles to show the *real* spread, not just averages.
- **Metric 2: Token Efficiency (Trend Line)**
  - Extract `input_tokens` vs `output_tokens` over time (timestamps).
  - Calculate "Token Expansion Rate" (Output/Input ratio) to visualize model verbosity.
- **Metric 3: Error/Retry Frequency (Bar/Pie)**
  - Count occurrences of `success: false` or `auto-retry` events in logs.

## 2. Script Development (`generate_new_research_charts.py`)
- Create a new Python script to:
  1.  Parse `run_logs/*.jsonl`.
  2.  Aggregate data points.
  3.  Generate SVG charts with a clean, academic style (bilingual titles/labels).
  
  **Proposed Charts**:
  - `new_response_time_dist.svg`: A box plot or violin plot showing the variability of API latency.
  - `new_token_efficiency.svg`: A scatter plot with trend line showing Input vs Output token relationship.
  - `new_error_rate_analysis.svg`: A bar chart showing error types and frequency.

## 3. Execution & Verification
- Run the script to generate SVG files in `assets/`.
- Verify the SVGs render correctly and contain accurate data from the logs.

## 4. Documentation Update
- Update `RESEARCH_METHODOLOGY.md` to reference these *new* charts.
- Update figure captions to reflect the new data insights.

## 5. Final Output
- Notify user of the newly generated charts and updated documentation.
