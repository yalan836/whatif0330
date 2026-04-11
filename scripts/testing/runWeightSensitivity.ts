import fs from "fs";
import { writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload } from "./lib/httpClient";
import { ensureTestingResultDir, weightSensitivityCsvPath, weightSensitivitySummaryPath } from "./lib/paths";
import { effectSizeCohenD, mean, welchTTestApprox } from "./lib/stats";
import { buildLongRoundMessages, runJudge } from "./runAblation";

const SAMPLE_COUNT = 10;
const LONG_ROUNDS = 40;

const WEIGHT_SETS: Array<{
  label: string;
  shortLabel: string;
  retrievalScoring: NonNullable<TextCallPayload["retrievalScoring"]>;
}> = [
  {
    label: "Current (0.60/0.25/0.15)",
    shortLabel: "current",
    retrievalScoring: {
      relevanceWeight: 0.6,
      recencyWeight: 0.25,
      roleFactorWeight: 0.15,
      roleWeights: { assistant: 0.55, user: 0.7, system: 0.25 },
    },
  },
  {
    label: "Relevance-heavy (0.80/0.10/0.10)",
    shortLabel: "relevance_heavy",
    retrievalScoring: {
      relevanceWeight: 0.8,
      recencyWeight: 0.1,
      roleFactorWeight: 0.1,
      roleWeights: { assistant: 0.55, user: 0.7, system: 0.25 },
    },
  },
  {
    label: "Balanced (0.50/0.30/0.20)",
    shortLabel: "balanced",
    retrievalScoring: {
      relevanceWeight: 0.5,
      recencyWeight: 0.3,
      roleFactorWeight: 0.2,
      roleWeights: { assistant: 0.55, user: 0.7, system: 0.25 },
    },
  },
  {
    label: "Role-adjusted (0.60/0.25/0.15; 0.60/0.60/0.25)",
    shortLabel: "role_adjusted",
    retrievalScoring: {
      relevanceWeight: 0.6,
      recencyWeight: 0.25,
      roleFactorWeight: 0.15,
      roleWeights: { assistant: 0.6, user: 0.6, system: 0.25 },
    },
  },
];

function formatPValue(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "N/A";
  if (value < 0.001) return "< 0.001";
  return value.toFixed(3);
}

function formatCi(ci: [number, number] | null) {
  if (!ci) return "N/A";
  return `[${ci[0].toFixed(2)}, ${ci[1].toFixed(2)}]`;
}

async function main() {
  const baseUrl = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
  const provider: TextCallPayload["provider"] =
    (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
  const model = provider === "deepseek" ? (process.env.TEST_MODEL || "deepseek-chat") : (process.env.TEST_MODEL || "gemini-3-flash-preview");
  const apiKey = provider === "deepseek" ? (process.env.DEEPSEEK_API_KEY || "") : (process.env.GEMINI_API_KEY || "");
  const embeddingApiKey = process.env.TEST_EMBEDDING_API_KEY || process.env.DASHSCOPE_API_KEY || "";
  const embeddingModel = process.env.TEST_EMBEDDING_MODEL || "text-embedding-v4";
  const embeddingBaseUrl = process.env.TEST_EMBEDDING_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];

  for (const weightSet of WEIGHT_SETS) {
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const messages = buildLongRoundMessages(LONG_ROUNDS);
      const payload: TextCallPayload = {
        provider,
        model,
        apiKey,
        embeddingApiKey,
        embeddingModel,
        embeddingBaseUrl,
        systemInstruction: "输出JSON对象，字段包含narrative、options、state_delta。",
        contextLimit: 15,
        ragLimit: 5,
        experimentGroup: "proposed",
        retrievalScoring: weightSet.retrievalScoring,
        messages,
      };

      const result = await callTextEndpoint(baseUrl, payload, 2);
      const text = String(result.json?.text || "");
      const { scores } = await runJudge(messages, text, `WeightSensitivity/${weightSet.label}`);

      rows.push({
        run_id: createId(`weight_${weightSet.shortLabel}`),
        weight_set: weightSet.label,
        sample_index: i + 1,
        avg_duration_ms: result.durationMs.toFixed(2),
        input_tokens: Number(result.json?.inputTokens || 0),
        output_tokens: Number(result.json?.outputTokens || 0),
        coherence_score_1_5: scores.coherenceScore ?? "",
        persona_retention_score_1_5: scores.personaRetentionScore ?? "",
        success_rate: result.ok ? 1 : 0,
      });
    }
  }

  writeCsv(
    weightSensitivityCsvPath,
    [
      "run_id",
      "weight_set",
      "sample_index",
      "avg_duration_ms",
      "input_tokens",
      "output_tokens",
      "coherence_score_1_5",
      "persona_retention_score_1_5",
      "success_rate",
    ],
    rows
  );

  const lines: string[] = [];
  lines.push("# Weight Sensitivity Summary");
  lines.push("");
  lines.push(`- Base URL: ${baseUrl}`);
  lines.push(`- Samples per setting: ${SAMPLE_COUNT}`);
  lines.push(`- Long-round protocol: ${LONG_ROUNDS} turns`);
  lines.push("");
  lines.push("## Descriptive Statistics");

  for (const weightSet of WEIGHT_SETS) {
    const subset = rows.filter((row) => row.weight_set === weightSet.label);
    const coherence = subset.map((row) => Number(row.coherence_score_1_5)).filter((value) => Number.isFinite(value));
    const persona = subset.map((row) => Number(row.persona_retention_score_1_5)).filter((value) => Number.isFinite(value));
    const duration = subset.map((row) => Number(row.avg_duration_ms)).filter((value) => Number.isFinite(value));
    lines.push(
      `- ${weightSet.label}: coherence=${mean(coherence).toFixed(2)}, persona=${mean(persona).toFixed(2)}, latency=${mean(duration).toFixed(2)}ms`
    );
  }

  lines.push("");
  lines.push("## Current vs Alternatives");

  const currentCoherence = rows
    .filter((row) => row.weight_set === WEIGHT_SETS[0].label)
    .map((row) => Number(row.coherence_score_1_5))
    .filter((value) => Number.isFinite(value));

  for (const weightSet of WEIGHT_SETS.slice(1)) {
    const comparison = rows
      .filter((row) => row.weight_set === weightSet.label)
      .map((row) => Number(row.coherence_score_1_5))
      .filter((value) => Number.isFinite(value));
    const stats = welchTTestApprox(currentCoherence, comparison);
    const d = effectSizeCohenD(currentCoherence, comparison);
    lines.push(
      `- Current vs ${weightSet.label}: meanDiff=${stats.meanDiff.toFixed(2)}, p=${formatPValue(stats.pValue)}, 95%CI=${formatCi(
        stats.ci95
      )}, d=${d.toFixed(4)}`
    );
  }

  fs.writeFileSync(weightSensitivitySummaryPath, `${lines.join("\n")}\n`, "utf8");
  console.log(`Weight sensitivity results written to ${weightSensitivityCsvPath}`);
  console.log(`Weight sensitivity summary written to ${weightSensitivitySummaryPath}`);
}

main().catch((error) => {
  console.error("Weight sensitivity test failed:", error);
  process.exit(1);
});
