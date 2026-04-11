import fs from "fs";
import path from "path";

export const projectRoot = process.cwd();
export const testingResultsDir = path.join(projectRoot, "logs", "testing_results");
export const unifiedEventsPath = path.join(testingResultsDir, "unified_events.jsonl");
export const concurrencyCsvPath = path.join(testingResultsDir, "concurrency_results.csv");
export const ablationCsvPath = path.join(testingResultsDir, "ablation_results.csv");
export const driftBenchmarkCsvPath = path.join(testingResultsDir, "drift_benchmark_results.csv");
export const driftBenchmarkRoundsCsvPath = path.join(testingResultsDir, "drift_benchmark_round_results.csv");
export const driftBenchmarkSummaryPath = path.join(testingResultsDir, "drift_benchmark_summary.md");
export const weightSensitivityCsvPath = path.join(testingResultsDir, "weight_sensitivity_results.csv");
export const weightSensitivitySummaryPath = path.join(testingResultsDir, "weight_sensitivity_summary.md");
export const regressionCsvPath = path.join(testingResultsDir, "regression_results.csv");
export const surveyCsvPath = path.join(testingResultsDir, "user_survey.csv");
export const summaryNotesPath = path.join(testingResultsDir, "summary_notes.md");

export function ensureTestingResultDir() {
  fs.mkdirSync(testingResultsDir, { recursive: true });
}
