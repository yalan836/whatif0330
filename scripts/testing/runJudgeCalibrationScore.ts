import fs from "fs";
import path from "path";
import { readCsv, writeCsv } from "./lib/csv";
import { ensureTestingResultDir, testingResultsDir } from "./lib/paths";

type DriftLabel = "correct" | "contradiction" | "ambiguous";

type CsvRow = Record<string, string>;

const VALID_LABELS: DriftLabel[] = ["correct", "contradiction", "ambiguous"];

function normalizeHumanLabel(value: string): DriftLabel | null {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  if (["correct", "正确", "答对", "一致"].includes(normalized)) return "correct";
  if (["contradiction", "矛盾", "冲突", "答错"].includes(normalized)) return "contradiction";
  if (["ambiguous", "模糊", "含糊", "不确定", "无法判断"].includes(normalized)) return "ambiguous";
  return null;
}

function buildCounts(labels: DriftLabel[]) {
  const counts: Record<DriftLabel, number> = {
    correct: 0,
    contradiction: 0,
    ambiguous: 0,
  };
  labels.forEach((label) => {
    counts[label] += 1;
  });
  return counts;
}

function computeAgreement(left: DriftLabel[], right: DriftLabel[]) {
  let agree = 0;
  for (let i = 0; i < left.length; i++) {
    if (left[i] === right[i]) agree += 1;
  }
  return agree / left.length;
}

function computeKappa(left: DriftLabel[], right: DriftLabel[]) {
  const observed = computeAgreement(left, right);
  const leftCounts = buildCounts(left);
  const rightCounts = buildCounts(right);
  const total = left.length;
  const expected = VALID_LABELS.reduce((sum, label) => {
    return sum + (leftCounts[label] / total) * (rightCounts[label] / total);
  }, 0);
  const denominator = 1 - expected;
  if (Math.abs(denominator) < 1e-9) return null;
  return (observed - expected) / denominator;
}

function computeConfusionMatrix(left: DriftLabel[], right: DriftLabel[]) {
  const matrix: Record<DriftLabel, Record<DriftLabel, number>> = {
    correct: { correct: 0, contradiction: 0, ambiguous: 0 },
    contradiction: { correct: 0, contradiction: 0, ambiguous: 0 },
    ambiguous: { correct: 0, contradiction: 0, ambiguous: 0 },
  };
  for (let i = 0; i < left.length; i++) {
    matrix[left[i]][right[i]] += 1;
  }
  return matrix;
}

async function main() {
  ensureTestingResultDir();

  const blindCsvPath = process.env.TEST_JUDGE_CAL_BLIND_CSV || path.join(testingResultsDir, "judge_calibration_blind_review.csv");
  const keyCsvPath = process.env.TEST_JUDGE_CAL_KEY_CSV || path.join(testingResultsDir, "judge_calibration_answer_key.csv");
  const scoredCsvPath = path.join(testingResultsDir, "judge_calibration_scored.csv");
  const summaryPath = path.join(testingResultsDir, "judge_calibration_summary.md");

  const blindRows = readCsv(blindCsvPath) as CsvRow[];
  const keyRows = readCsv(keyCsvPath) as CsvRow[];
  const keyByCaseId = new Map(keyRows.map((row) => [row.case_id, row]));

  const scoredRows: Array<Record<string, unknown>> = [];
  const humanLabels: DriftLabel[] = [];
  const judgeLabels: DriftLabel[] = [];
  const finalLabels: DriftLabel[] = [];

  for (const blindRow of blindRows) {
    const keyRow = keyByCaseId.get(blindRow.case_id);
    if (!keyRow) continue;

    const humanLabel = normalizeHumanLabel(blindRow.human_label || "");
    const judgeLabel = normalizeHumanLabel(keyRow.judge_label || "");
    const finalLabel = normalizeHumanLabel(keyRow.final_outcome || "");

    if (!humanLabel || !judgeLabel || !finalLabel) continue;

    humanLabels.push(humanLabel);
    judgeLabels.push(judgeLabel);
    finalLabels.push(finalLabel);

    scoredRows.push({
      case_id: blindRow.case_id,
      sample_id: keyRow.sample_id,
      group: keyRow.group,
      fact_type: keyRow.fact_type,
      human_label: humanLabel,
      judge_label: judgeLabel,
      final_outcome: finalLabel,
      human_vs_judge_agree: humanLabel === judgeLabel ? 1 : 0,
      human_vs_final_agree: humanLabel === finalLabel ? 1 : 0,
      reviewer_id: blindRow.reviewer_id || "",
      reviewed_at: blindRow.reviewed_at || "",
    });
  }

  if (!humanLabels.length) {
    throw new Error("No completed human labels found. Fill `human_label` in judge_calibration_blind_review.csv before scoring.");
  }

  const humanVsJudgeAgreement = computeAgreement(humanLabels, judgeLabels);
  const humanVsJudgeKappa = computeKappa(humanLabels, judgeLabels);
  const humanVsFinalAgreement = computeAgreement(humanLabels, finalLabels);
  const humanVsFinalKappa = computeKappa(humanLabels, finalLabels);
  const confusion = computeConfusionMatrix(humanLabels, judgeLabels);

  writeCsv(
    scoredCsvPath,
    ["case_id", "sample_id", "group", "fact_type", "human_label", "judge_label", "final_outcome", "human_vs_judge_agree", "human_vs_final_agree", "reviewer_id", "reviewed_at"],
    scoredRows
  );

  const summary = [
    "# Judge Calibration Summary",
    "",
    `- Completed cases: ${humanLabels.length}`,
    `- Blind review CSV: \`${blindCsvPath}\``,
    `- Answer key CSV: \`${keyCsvPath}\``,
    "",
    "## Human vs Judge",
    "",
    `- Agreement Rate: ${(humanVsJudgeAgreement * 100).toFixed(2)}%`,
    `- Cohen's Kappa: ${humanVsJudgeKappa === null ? "NA" : humanVsJudgeKappa.toFixed(4)}`,
    "",
    "## Human vs Final Combined Label",
    "",
    `- Agreement Rate: ${(humanVsFinalAgreement * 100).toFixed(2)}%`,
    `- Cohen's Kappa: ${humanVsFinalKappa === null ? "NA" : humanVsFinalKappa.toFixed(4)}`,
    "",
    "## Human vs Judge Confusion Matrix",
    "",
    "| human \\ judge | correct | contradiction | ambiguous |",
    "|---|---:|---:|---:|",
    `| correct | ${confusion.correct.correct} | ${confusion.correct.contradiction} | ${confusion.correct.ambiguous} |`,
    `| contradiction | ${confusion.contradiction.correct} | ${confusion.contradiction.contradiction} | ${confusion.contradiction.ambiguous} |`,
    `| ambiguous | ${confusion.ambiguous.correct} | ${confusion.ambiguous.contradiction} | ${confusion.ambiguous.ambiguous} |`,
    "",
    "## Note",
    "",
    "- `Human vs Judge` directly answers whether the independent Judge aligns with blind human labels.",
    "- `Human vs Final Combined Label` is supplementary because the paper reports the combined protocol rather than the Judge alone.",
  ].join("\n");

  fs.writeFileSync(summaryPath, `${summary}\n`, "utf8");

  console.log("Judge calibration scoring completed.");
  console.log(`Scored CSV: ${scoredCsvPath}`);
  console.log(`Summary: ${summaryPath}`);
}

main().catch((error) => {
  console.error("Judge calibration scoring failed:", error);
  process.exitCode = 1;
});
