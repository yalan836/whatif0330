import { writeCsv } from "./lib/csv";
import { ensureTestingResultDir, surveyCsvPath } from "./lib/paths";

export function initSurveyTemplate() {
  ensureTestingResultDir();
  const rows = Array.from({ length: 20 }).map((_, index) => ({
    user_id: `U${String(index + 1).padStart(3, "0")}`,
    coherence_1_5: "",
    speed_1_5: "",
    immersion_1_5: "",
    rule_clarity_1_5: "",
    overall_1_5: "",
    comment: "",
  }));
  writeCsv(
    surveyCsvPath,
    ["user_id", "coherence_1_5", "speed_1_5", "immersion_1_5", "rule_clarity_1_5", "overall_1_5", "comment"],
    rows
  );
  return rows.length;
}
