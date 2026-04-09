import fs from "fs";
import path from "path";

export const projectRoot = process.cwd();
export const testingResultsDir = path.join(projectRoot, "logs", "testing_results");
export const unifiedEventsPath = path.join(testingResultsDir, "unified_events.jsonl");
export const concurrencyCsvPath = path.join(testingResultsDir, "concurrency_results.csv");
export const ablationCsvPath = path.join(testingResultsDir, "ablation_results.csv");
export const regressionCsvPath = path.join(testingResultsDir, "regression_results.csv");
export const surveyCsvPath = path.join(testingResultsDir, "user_survey.csv");
export const summaryNotesPath = path.join(testingResultsDir, "summary_notes.md");

export function ensureTestingResultDir() {
  fs.mkdirSync(testingResultsDir, { recursive: true });
}
