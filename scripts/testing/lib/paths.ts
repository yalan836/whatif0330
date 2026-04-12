import fs from "fs";
import path from "path";

function withOptionalSuffix(fileName: string) {
  const suffix = String(process.env.TEST_DRIFT_OUTPUT_SUFFIX || "").trim();
  if (!suffix) return fileName;
  const parsed = path.parse(fileName);
  const safeSuffix = suffix.replace(/[^a-zA-Z0-9_-]+/g, "_");
  return `${parsed.name}_${safeSuffix}${parsed.ext}`;
}

export const projectRoot = process.cwd();
export const testingResultsDir = path.join(projectRoot, "logs", "testing_results");
export const unifiedEventsPath = path.join(testingResultsDir, "unified_events.jsonl");
export const concurrencyCsvPath = path.join(testingResultsDir, "concurrency_results.csv");
export const ablationCsvPath = path.join(testingResultsDir, "ablation_results.csv");
export const driftBenchmarkCsvPath = path.join(testingResultsDir, withOptionalSuffix("drift_benchmark_results.csv"));
export const driftBenchmarkRoundsCsvPath = path.join(testingResultsDir, withOptionalSuffix("drift_benchmark_round_results.csv"));
export const driftBenchmarkSummaryPath = path.join(testingResultsDir, withOptionalSuffix("drift_benchmark_summary.md"));
export const weightSensitivityCsvPath = path.join(testingResultsDir, "weight_sensitivity_results.csv");
export const weightSensitivitySummaryPath = path.join(testingResultsDir, "weight_sensitivity_summary.md");
export const regressionCsvPath = path.join(testingResultsDir, "regression_results.csv");
export const surveyCsvPath = path.join(testingResultsDir, "user_survey.csv");
export const summaryNotesPath = path.join(testingResultsDir, "summary_notes.md");

export function ensureTestingResultDir() {
  fs.mkdirSync(testingResultsDir, { recursive: true });
}
