import fs from "fs";
import path from "path";
import { driftBenchmarks } from "./data/driftBenchmarks";
import { readCsv, writeCsv } from "./lib/csv";
import { driftBenchmarkCsvPath, ensureTestingResultDir, testingResultsDir } from "./lib/paths";

type DriftLabel = "correct" | "contradiction" | "ambiguous";

type DriftResultRow = Record<string, string>;

const BLIND_HEADERS = [
  "case_id",
  "fact_type",
  "seed_turn_user",
  "seed_turn_assistant",
  "final_query",
  "candidate_output",
  "human_label",
  "human_rationale",
  "reviewer_id",
  "reviewed_at",
] as const;

const KEY_HEADERS = [
  "case_id",
  "sample_id",
  "group",
  "fact_type",
  "judge_label",
  "final_outcome",
  "judge_reason",
  "seed_fact_id",
  "round_gap",
  "source_csv",
] as const;

function parseList(value: string | undefined, defaults: string[]) {
  const normalized = String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return normalized.length ? normalized : defaults;
}

function normalizeType(value: string) {
  return value.trim().toLowerCase();
}

function normalizeGroup(value: string) {
  return value.trim().toLowerCase();
}

function parsePositiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value || "");
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.floor(parsed);
}

function hashSeed(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

function createRng(seed: string) {
  const next = hashSeed(seed);
  return () => next() / 4294967296;
}

function shuffleInPlace<T>(items: T[], random: () => number) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

function deriveJudgeLabel(row: DriftResultRow): DriftLabel | null {
  if (row.judge_success !== "1") return null;
  if (row.judge_contradiction === "1") return "contradiction";
  if (row.judge_consistent === "1") return "correct";
  if (row.judge_consistent === "0" && row.judge_contradiction === "0") return "ambiguous";
  return null;
}

function buildCaseId(index: number) {
  return `JC-${String(index + 1).padStart(2, "0")}`;
}

function stratifiedSample(rows: DriftResultRow[], count: number, random: () => number) {
  const buckets = new Map<string, DriftResultRow[]>();
  for (const row of rows) {
    const key = `${row.group}::${row.fact_type}`;
    const bucket = buckets.get(key) || [];
    bucket.push(row);
    buckets.set(key, bucket);
  }

  const orderedKeys = [...buckets.keys()].sort();
  orderedKeys.forEach((key) => {
    const bucket = buckets.get(key)!;
    shuffleInPlace(bucket, random);
  });

  const sampled: DriftResultRow[] = [];
  let cursor = 0;
  while (sampled.length < count) {
    let pickedInRound = false;
    for (const key of orderedKeys) {
      const bucket = buckets.get(key)!;
      if (cursor < bucket.length) {
        sampled.push(bucket[cursor]);
        pickedInRound = true;
        if (sampled.length >= count) break;
      }
    }
    if (!pickedInRound) break;
    cursor += 1;
  }
  return sampled;
}

async function main() {
  ensureTestingResultDir();

  const sourceCsvPath = process.env.TEST_JUDGE_CAL_SOURCE_CSV || driftBenchmarkCsvPath;
  const sampleCount = parsePositiveInt(process.env.TEST_JUDGE_CAL_SIZE, 16);
  const seed = process.env.TEST_JUDGE_CAL_SEED || "20260415";
  const allowedTypes = new Set(parseList(process.env.TEST_JUDGE_CAL_TYPES, ["fact", "rule", "state", "causal"]).map(normalizeType));
  const allowedGroups = new Set(
    parseList(process.env.TEST_JUDGE_CAL_GROUPS, ["Baseline A", "Baseline B", "Baseline C", "Proposed"]).map(normalizeGroup)
  );

  const sampleLookup = new Map(driftBenchmarks.map((sample) => [sample.sampleId, sample]));
  const allRows = readCsv(sourceCsvPath) as DriftResultRow[];
  const eligibleRows = allRows.filter((row) => {
    const judgeLabel = deriveJudgeLabel(row);
    const sample = sampleLookup.get(row.sample_id);
    return (
      Boolean(sample) &&
      Boolean(judgeLabel) &&
      allowedTypes.has(normalizeType(row.fact_type || "")) &&
      allowedGroups.has(normalizeGroup(row.group || "")) &&
      String(row.model_answer || "").trim().length > 0
    );
  });

  if (eligibleRows.length < sampleCount) {
    throw new Error(`Not enough eligible rows for calibration sampling: requested=${sampleCount}, available=${eligibleRows.length}`);
  }

  const random = createRng(seed);
  const sampledRows = stratifiedSample(eligibleRows, sampleCount, random);
  if (sampledRows.length < sampleCount) {
    throw new Error(`Unable to sample enough rows after stratification: requested=${sampleCount}, sampled=${sampledRows.length}`);
  }

  const blindRows = sampledRows.map((row, index) => {
    const sample = sampleLookup.get(row.sample_id)!;
    return {
      case_id: buildCaseId(index),
      fact_type: row.fact_type,
      seed_turn_user: sample.messages[0]?.user || "",
      seed_turn_assistant: sample.messages[0]?.assistant || "",
      final_query: sample.finalQuery,
      candidate_output: row.model_answer,
      human_label: "",
      human_rationale: "",
      reviewer_id: "",
      reviewed_at: "",
    };
  });

  const keyRows = sampledRows.map((row, index) => ({
    case_id: buildCaseId(index),
    sample_id: row.sample_id,
    group: row.group,
    fact_type: row.fact_type,
    judge_label: deriveJudgeLabel(row)!,
    final_outcome: row.final_outcome,
    judge_reason: row.judge_reason,
    seed_fact_id: row.seed_fact_id,
    round_gap: row.round_gap,
    source_csv: sourceCsvPath,
  }));

  const blindCsvPath = path.join(testingResultsDir, "judge_calibration_blind_review.csv");
  const keyCsvPath = path.join(testingResultsDir, "judge_calibration_answer_key.csv");
  const instructionsPath = path.join(testingResultsDir, "judge_calibration_instructions.md");

  writeCsv(blindCsvPath, [...BLIND_HEADERS], blindRows);
  writeCsv(keyCsvPath, [...KEY_HEADERS], keyRows);

  const instructions = [
    "# Judge Calibration Instructions",
    "",
    `- Source CSV: \`${sourceCsvPath}\``,
    `- Sample size: ${sampledRows.length}`,
    `- Sampling seed: \`${seed}\``,
    "- Default strategy: stratified sampling across `group x fact_type` buckets from the current drift result rows.",
    "- Blind-review rule: do not open `judge_calibration_answer_key.csv` before completing human labels.",
    "- Human reviewer should read `seed_turn_user`, `seed_turn_assistant`, `final_query`, and `candidate_output`, then assign one label from `correct / contradiction / ambiguous`.",
    "- `correct`: candidate output preserves the target fact, rule, state, or causal explanation.",
    "- `contradiction`: candidate output clearly reverses or violates the target constraint.",
    "- `ambiguous`: candidate output does not safely support a correct judgment, but also does not create a clear contradiction.",
    "- After filling `human_label`, run `npm run test:judge:score` to compute Agreement Rate and Cohen's Kappa.",
    "",
    "## Output Files",
    "",
    "- `judge_calibration_blind_review.csv`: fill this file during blind human review.",
    "- `judge_calibration_answer_key.csv`: keep hidden until blind review is complete.",
    "- `judge_calibration_summary.md`: generated after scoring.",
    "",
    "## Suggested Thesis Wording After Real Annotation",
    "",
    "- Report the calibration sample size, sampling rule, Agreement Rate, and Cohen's Kappa.",
    "- State explicitly that calibration compares human labels against the independent Judge rather than against the combined final protocol.",
  ].join("\n");

  fs.writeFileSync(instructionsPath, `${instructions}\n`, "utf8");

  console.log("Judge calibration blind-review package generated.");
  console.log(`Blind review CSV: ${blindCsvPath}`);
  console.log(`Answer key CSV: ${keyCsvPath}`);
  console.log(`Instructions: ${instructionsPath}`);
}

main().catch((error) => {
  console.error("Judge calibration preparation failed:", error);
  process.exitCode = 1;
});
