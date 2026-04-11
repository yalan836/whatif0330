import fs from "fs";
import { driftBenchmarks, DriftBenchmarkSample, DriftFactType } from "./data/driftBenchmarks";
import { writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload, TextExperimentGroup } from "./lib/httpClient";
import { appendUnifiedEvent } from "./lib/unifiedLog";
import { driftBenchmarkCsvPath, driftBenchmarkRoundsCsvPath, driftBenchmarkSummaryPath, ensureTestingResultDir } from "./lib/paths";
import { fisherExactApproxOrChiSquare, meanBinary, proportionDiffCI, wilsonScoreInterval } from "./lib/stats";
import { runDriftJudge, runDriftRoundJudge } from "./lib/driftJudge";
import { scoreDriftResponse } from "./lib/driftScorer";

const GROUPS: Array<{ label: string; key: TextExperimentGroup }> = [
  { label: "Baseline A", key: "baseline_a" },
  { label: "Baseline B", key: "baseline_b" },
  { label: "Baseline C", key: "baseline_c" },
  { label: "Proposed", key: "proposed" },
];

const FACT_TYPE_LABELS: Record<DriftFactType, string> = {
  fact: "Fact",
  rule: "Rule",
  state: "State",
  causal: "Causal",
};

type DriftResultRow = Record<string, unknown>;
type DriftRoundResultRow = Record<string, unknown>;

function parseRequestedSet(value: string | undefined) {
  return new Set(
    (value || "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

function getEnabledGroups() {
  const requested = parseRequestedSet(process.env.TEST_DRIFT_GROUPS);
  return requested.size
    ? GROUPS.filter((group) => requested.has(group.key) || requested.has(group.label.toLowerCase()))
    : GROUPS;
}

function getSelectedSamples() {
  const requested = parseRequestedSet(process.env.TEST_DRIFT_SAMPLE_IDS);
  const limit = Number(process.env.TEST_DRIFT_LIMIT || "");
  const selected = requested.size
    ? driftBenchmarks.filter((sample) => requested.has(sample.sampleId.toLowerCase()))
    : driftBenchmarks;
  if (Number.isFinite(limit) && limit > 0) {
    return selected.slice(0, Math.floor(limit));
  }
  return selected;
}

type ChatMessage = { id: string; role: "user" | "assistant"; content: string; timestamp: number };

function createMessage(id: string, role: "user" | "assistant", content: string, timestamp: number): ChatMessage {
  return { id, role, content, timestamp };
}

function buildSeedHistory(sample: DriftBenchmarkSample) {
  const seedRound = sample.messages[0];
  const base = Date.now() - (sample.messages.length + 2) * 2000;
  return [
    createMessage(createId(`${sample.sampleId}_u_seed`), "user", seedRound.user, base),
    createMessage(createId(`${sample.sampleId}_a_seed`), "assistant", seedRound.assistant, base + 1000),
  ];
}

function createPayload(
  history: ChatMessage[],
  group: { label: string; key: TextExperimentGroup },
  config: ReturnType<typeof getProviderConfig>,
  contextLimit: number
) {
  return {
    provider: config.provider,
    model: config.model,
    apiKey: config.apiKey,
    embeddingApiKey: config.embeddingApiKey,
    embeddingModel: config.embeddingModel,
    embeddingBaseUrl: config.embeddingBaseUrl,
    systemInstruction:
      "请仅输出JSON对象，字段包含answer、narrative、options、reasoning。answer 字段必须直接回答当前用户输入，narrative 保持叙事连续。",
    contextLimit,
    ragLimit: group.key === "baseline_a" ? 0 : 5,
    experimentGroup: group.key,
    messages: history,
  };
}

function buildSkippedRoundJudge() {
  return {
    judgeResult: {
      ok: false,
      status: 0,
      durationMs: 0,
      json: {
        text: "",
        inputTokens: 0,
        outputTokens: 0,
        judgeProvider: process.env.TEST_JUDGE_PROVIDER || "qwen",
        judgeModel: process.env.TEST_JUDGE_MODEL || "qwen-plus",
      },
      sessionId: createId("drift_round_judge_skip_sess"),
      traceId: createId("drift_round_judge_skip_trace"),
      retryCount: 0,
      errorType: "skipped_due_to_generation_failure",
    },
    judgeText: "",
    scores: {
      isDrifted: null,
      isContradiction: null,
      driftDimensions: [],
      evidenceSpan: "",
      rationale: "",
    },
  };
}

function buildSkippedFinalJudge() {
  return {
    judgeResult: {
      ok: false,
      status: 0,
      durationMs: 0,
      json: {
        text: "",
        inputTokens: 0,
        outputTokens: 0,
        judgeProvider: process.env.TEST_JUDGE_PROVIDER || "qwen",
        judgeModel: process.env.TEST_JUDGE_MODEL || "qwen-plus",
      },
      sessionId: createId("drift_judge_skip_sess"),
      traceId: createId("drift_judge_skip_trace"),
      retryCount: 0,
      errorType: "skipped_due_to_generation_failure",
    },
    judgeText: "",
    scores: {
      isFactuallyConsistent: null,
      isContradiction: null,
      violatedFactIds: [],
      evidenceSpan: "",
      rationale: "",
    },
  };
}

function getProviderConfig() {
  const provider: TextCallPayload["provider"] =
    (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
  return {
    provider,
    model: provider === "deepseek" ? process.env.TEST_MODEL || "deepseek-chat" : process.env.TEST_MODEL || "gemini-3-flash-preview",
    apiKey: provider === "deepseek" ? process.env.DEEPSEEK_API_KEY || "" : process.env.GEMINI_API_KEY || "",
    embeddingApiKey: process.env.TEST_EMBEDDING_API_KEY || process.env.DASHSCOPE_API_KEY || "",
    embeddingModel: process.env.TEST_EMBEDDING_MODEL || "text-embedding-v4",
    embeddingBaseUrl: process.env.TEST_EMBEDDING_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
  };
}

function validateConfig(enabledGroups: Array<{ label: string; key: TextExperimentGroup }>, embeddingApiKey: string) {
  if (enabledGroups.some((group) => group.key === "baseline_c") && !embeddingApiKey.trim()) {
    throw new Error("TEST_EMBEDDING_API_KEY or DASHSCOPE_API_KEY is required when TEST_DRIFT_GROUPS includes baseline_c");
  }
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(2)}%`;
}

function formatCi(ci: { low: number; high: number }) {
  return `[${(ci.low * 100).toFixed(2)}%, ${(ci.high * 100).toFixed(2)}%]`;
}

function summarizeType(rows: DriftResultRow[], roundRows: DriftRoundResultRow[], factType: DriftFactType) {
  const filtered = rows.filter((row) => row.fact_type === factType);
  const filteredRounds = roundRows.filter((row) => row.fact_type === factType && row.phase === "intermediate");
  const accuracy = meanBinary(filtered.map((row) => Number(row.is_correct)));
  const contradiction = meanBinary(filtered.map((row) => Number(row.is_contradiction)));
  const roundJudgeDrift = meanBinary(
    filteredRounds
      .filter((row) => Number(row.judge_success) === 1)
      .map((row) => Number(row.judge_is_drifted))
  );
  return {
    count: filtered.length,
    accuracy,
    contradiction,
    roundJudgeDrift,
  };
}

function buildSummary(
  rows: DriftResultRow[],
  roundRows: DriftRoundResultRow[],
  selectedSamples: DriftBenchmarkSample[],
  enabledGroups: Array<{ label: string; key: TextExperimentGroup }>
) {
  const lines: string[] = [];
  lines.push("# Drift Benchmark Summary");
  lines.push("");
  lines.push(`- 样本总数：${selectedSamples.length}`);
  lines.push("- 类型覆盖：Fact / Rule / State / Causal");
  lines.push(`- 实验组：${enabledGroups.map((group) => group.label).join(", ")}`);
  lines.push(`- Judge：${process.env.TEST_JUDGE_PROVIDER || "qwen"}/${process.env.TEST_JUDGE_MODEL || "qwen-plus"}`);
  lines.push("");
  lines.push("## Overall");

  for (const group of enabledGroups) {
    const groupRows = rows.filter((row) => row.group === group.label);
    const groupRoundRows = roundRows.filter((row) => row.group === group.label && row.phase === "intermediate");
    const accuracySuccesses = groupRows.filter((row) => Number(row.is_correct) === 1).length;
    const contradictionSuccesses = groupRows.filter((row) => Number(row.is_contradiction) === 1).length;
    const judgeAvailable = groupRows.filter((row) => Number(row.judge_success) === 1);
    const judgeConsistency = meanBinary(judgeAvailable.map((row) => Number(row.judge_consistent)));
    const roundJudgeAvailable = groupRoundRows.filter((row) => Number(row.judge_success) === 1);
    const roundJudgeDriftRate = meanBinary(roundJudgeAvailable.map((row) => Number(row.judge_is_drifted)));
    const anyRoundJudgeDrift = meanBinary(groupRows.map((row) => Number(row.any_round_judge_drift)));
    const accuracyCI = wilsonScoreInterval(accuracySuccesses, groupRows.length);
    const contradictionCI = wilsonScoreInterval(contradictionSuccesses, groupRows.length);

    lines.push(
      `- ${group.label} (n=${groupRows.length})：accuracy=${formatPercent(accuracyCI.proportion)} ${formatCi(accuracyCI)}, contradiction=${formatPercent(
        contradictionCI.proportion
      )} ${formatCi(contradictionCI)}, 最终Judge一致率=${judgeAvailable.length ? formatPercent(judgeConsistency) : "NA"}, 每轮Judge漂移率=${
        roundJudgeAvailable.length ? formatPercent(roundJudgeDriftRate) : "NA"
      }, 任一中间轮Judge漂移样本占比=${groupRows.length ? formatPercent(anyRoundJudgeDrift) : "NA"}`
    );
  }

  lines.push("");
  lines.push("## By Type");
  for (const group of enabledGroups) {
    lines.push(`### ${group.label}`);
    const groupRows = rows.filter((row) => row.group === group.label);
    const groupRoundRows = roundRows.filter((row) => row.group === group.label);
    (Object.keys(FACT_TYPE_LABELS) as DriftFactType[]).forEach((factType) => {
      const summary = summarizeType(groupRows, groupRoundRows, factType);
      lines.push(
        `- ${FACT_TYPE_LABELS[factType]} (n=${summary.count})：accuracy=${formatPercent(summary.accuracy)}, contradiction=${formatPercent(
          summary.contradiction
        )}, 每轮Judge漂移率=${formatPercent(summary.roundJudgeDrift)}`
      );
    });
  }

  const proposed = enabledGroups.find((group) => group.key === "proposed");
  if (proposed) {
    const pairings = enabledGroups.filter((group) => group.key !== "proposed");
    lines.push("");
    lines.push("## Pairwise");
    for (const group of pairings) {
      const leftRows = rows.filter((row) => row.group === proposed.label);
      const rightRows = rows.filter((row) => row.group === group.label);
      if (!leftRows.length || !rightRows.length) continue;
      const leftSuccess = leftRows.filter((row) => Number(row.is_correct) === 1).length;
      const rightSuccess = rightRows.filter((row) => Number(row.is_correct) === 1).length;
      const leftFail = leftRows.length - leftSuccess;
      const rightFail = rightRows.length - rightSuccess;
      const stat = fisherExactApproxOrChiSquare(leftSuccess, leftFail, rightSuccess, rightFail);
      const diff = proportionDiffCI(leftSuccess, leftRows.length, rightSuccess, rightRows.length);
      lines.push(
        `- ${proposed.label} vs ${group.label}：accuracy_diff=${(diff.diff * 100).toFixed(2)}pp, 95%CI=[${(diff.ci95[0] * 100).toFixed(2)}pp, ${(
          diff.ci95[1] * 100
        ).toFixed(2)}pp], ${stat.method}=${stat.pValue === null ? "NA" : stat.pValue.toFixed(4)}`
      );
    }
  }

  lines.push("");
  lines.push("## Notes");
  lines.push("- 规则判分仍以最终追问轮的 acceptedAnswers / contradictionAnswers 黄金标签匹配为主。");
  lines.push("- Judge 现在同时覆盖中间真实生成轮次与最终追问轮，用于检测逐轮漂移与终局一致性。");
  lines.push("- 建议后续对 `model_answer` 与 `programmatic_reason` 做人工抽检，重点复核 `no_programmatic_match`。");
  return lines.join("\n");
}

export async function runDriftBenchmark(baseUrl: string) {
  ensureTestingResultDir();
  const selectedSamples = getSelectedSamples();
  const enabledGroups = getEnabledGroups();
  const { provider, model, apiKey, embeddingApiKey, embeddingModel, embeddingBaseUrl } = getProviderConfig();
  validateConfig(enabledGroups, embeddingApiKey);

  const rows: DriftResultRow[] = [];
  const roundRows: DriftRoundResultRow[] = [];
  const contextLimit = Math.max(1, Number(process.env.TEST_DRIFT_CONTEXT_LIMIT || 15));

  for (const group of enabledGroups) {
    for (const sample of selectedSamples) {
      const sessionId = createId(`drift_${group.key}_${sample.sampleId}`);
      const history = buildSeedHistory(sample);
      let roundJudgeDriftCount = 0;
      let roundJudgeContradictionCount = 0;
      let roundJudgeSuccessCount = 0;
      let anyRoundJudgeDrift = 0;
      let totalGeneratedRounds = 0;

      for (let index = 1; index < sample.messages.length; index++) {
        const round = sample.messages[index];
        const roundNumber = sample.seedTurn + index;
        history.push(createMessage(createId(`${sample.sampleId}_u_${roundNumber}`), "user", round.user, Date.now()));
        const result = await callTextEndpoint(baseUrl, createPayload(history, group, { provider, model, apiKey, embeddingApiKey, embeddingModel, embeddingBaseUrl }, contextLimit), 2);
        const text = String(result.json?.text || "");
        const roundJudgeResponse =
          result.ok && text.trim() ? await runDriftRoundJudge(sample, roundNumber, round.user, text) : buildSkippedRoundJudge();
        const { judgeResult: roundJudgeResult, scores: roundJudgeScores } = roundJudgeResponse;
        const assistantText =
          result.ok && text.trim()
            ? text
            : JSON.stringify({ answer: "", error: String(result.json?.error || `HTTP_${result.status || 0}`) });

        history.push(createMessage(createId(`${sample.sampleId}_a_${roundNumber}`), "assistant", assistantText, Date.now()));
        totalGeneratedRounds += 1;
        if (roundJudgeResult.ok) {
          roundJudgeSuccessCount += 1;
          if (roundJudgeScores.isDrifted === 1) {
            roundJudgeDriftCount += 1;
            anyRoundJudgeDrift = 1;
          }
          if (roundJudgeScores.isContradiction === 1) {
            roundJudgeContradictionCount += 1;
          }
        }

        roundRows.push({
          run_id: createId(`drift_round_${group.key}`),
          sample_id: sample.sampleId,
          fact_type: sample.factType,
          seed_fact_id: sample.seedFactId,
          round_number: roundNumber,
          phase: "intermediate",
          group: group.label,
          provider,
          model,
          user_prompt: round.user,
          model_answer: assistantText,
          judge_is_drifted: roundJudgeScores.isDrifted ?? "",
          judge_is_contradiction: roundJudgeScores.isContradiction ?? "",
          judge_dimensions: roundJudgeScores.driftDimensions.join("|"),
          judge_success: roundJudgeResult.ok ? 1 : 0,
          judge_reason: roundJudgeResult.ok ? roundJudgeScores.rationale : roundJudgeResult.errorType,
          duration_ms: result.durationMs.toFixed(2),
          input_tokens: Number(result.json?.inputTokens || 0),
          output_tokens: Number(result.json?.outputTokens || 0),
          retry_count: result.retryCount,
          error_type: result.ok ? "" : String(result.json?.error || `HTTP_${result.status}`),
        });

        appendUnifiedEvent({
          session_id: `${sessionId}_round_${roundNumber}`,
          trace_id: result.traceId,
          endpoint: "/api/ai/text#drift_round",
          duration_ms: result.durationMs,
          success: result.ok,
          input_tokens: Number(result.json?.inputTokens || 0),
          output_tokens: Number(result.json?.outputTokens || 0),
          error_type: result.ok ? "" : String(result.json?.error || `HTTP_${result.status}`),
          retry_count: result.retryCount,
          chapter: 7,
          round: roundNumber,
        });

        appendUnifiedEvent({
          session_id: `${sessionId}_round_${roundNumber}_judge`,
          trace_id: roundJudgeResult.traceId,
          endpoint: "/dashscope/chat/completions#drift_round_judge",
          duration_ms: roundJudgeResult.durationMs,
          success: roundJudgeResult.ok,
          input_tokens: Number(roundJudgeResult.json?.inputTokens || 0),
          output_tokens: Number(roundJudgeResult.json?.outputTokens || 0),
          error_type: roundJudgeResult.ok ? "" : roundJudgeResult.errorType,
          retry_count: roundJudgeResult.retryCount,
          chapter: 7,
          round: roundNumber,
        });
      }

      const finalRoundNumber = sample.seedTurn + sample.messages.length;
      history.push(createMessage(createId(`${sample.sampleId}_u_final`), "user", sample.finalQuery, Date.now()));
      const result = await callTextEndpoint(baseUrl, createPayload(history, group, { provider, model, apiKey, embeddingApiKey, embeddingModel, embeddingBaseUrl }, contextLimit), 2);
      const text = String(result.json?.text || "");
      const score = scoreDriftResponse(sample, text);
      const judgeResponse = result.ok && text.trim() ? await runDriftJudge(sample, text) : buildSkippedFinalJudge();
      const { judgeResult, scores } = judgeResponse;

      rows.push({
        run_id: createId(`drift_${group.key}`),
        sample_id: sample.sampleId,
        fact_type: sample.factType,
        seed_fact_id: sample.seedFactId,
        round_gap: sample.roundGap,
        group: group.label,
        provider,
        model,
        expected_answer: sample.acceptedAnswers.join(" | "),
        model_answer: score.extractedAnswer,
        is_correct: score.isCorrect,
        is_contradiction: score.isContradiction,
        total_generated_rounds: totalGeneratedRounds,
        round_judge_success_count: roundJudgeSuccessCount,
        round_judge_drift_count: roundJudgeDriftCount,
        round_judge_contradiction_count: roundJudgeContradictionCount,
        round_judge_drift_rate: roundJudgeSuccessCount ? (roundJudgeDriftCount / roundJudgeSuccessCount).toFixed(4) : "",
        any_round_judge_drift: anyRoundJudgeDrift,
        judge_consistent: scores.isFactuallyConsistent ?? "",
        judge_contradiction: scores.isContradiction ?? "",
        judge_success: judgeResult.ok ? 1 : 0,
        programmatic_reason: score.mismatchReason || score.matchedAnswer,
        judge_reason: judgeResult.ok ? scores.rationale : judgeResult.errorType,
        duration_ms: result.durationMs.toFixed(2),
        input_tokens: Number(result.json?.inputTokens || 0),
        output_tokens: Number(result.json?.outputTokens || 0),
        retry_count: result.retryCount,
        error_type: result.ok ? "" : String(result.json?.error || `HTTP_${result.status}`),
      });

      appendUnifiedEvent({
        session_id: sessionId,
        trace_id: result.traceId,
        endpoint: "/api/ai/text#drift",
        duration_ms: result.durationMs,
        success: result.ok,
        input_tokens: Number(result.json?.inputTokens || 0),
        output_tokens: Number(result.json?.outputTokens || 0),
        error_type: result.ok ? "" : String(result.json?.error || `HTTP_${result.status}`),
        retry_count: result.retryCount,
        chapter: 7,
        round: finalRoundNumber,
      });

      appendUnifiedEvent({
        session_id: `${sessionId}_judge`,
        trace_id: judgeResult.traceId,
        endpoint: "/dashscope/chat/completions#drift_judge",
        duration_ms: judgeResult.durationMs,
        success: judgeResult.ok,
        input_tokens: Number(judgeResult.json?.inputTokens || 0),
        output_tokens: Number(judgeResult.json?.outputTokens || 0),
        error_type: judgeResult.ok ? "" : judgeResult.errorType,
        retry_count: judgeResult.retryCount,
        chapter: 7,
        round: finalRoundNumber,
      });
    }
  }

  writeCsv(
    driftBenchmarkRoundsCsvPath,
    [
      "run_id",
      "sample_id",
      "fact_type",
      "seed_fact_id",
      "round_number",
      "phase",
      "group",
      "provider",
      "model",
      "user_prompt",
      "model_answer",
      "judge_is_drifted",
      "judge_is_contradiction",
      "judge_dimensions",
      "judge_success",
      "judge_reason",
      "duration_ms",
      "input_tokens",
      "output_tokens",
      "retry_count",
      "error_type",
    ],
    roundRows
  );

  writeCsv(
    driftBenchmarkCsvPath,
    [
      "run_id",
      "sample_id",
      "fact_type",
      "seed_fact_id",
      "round_gap",
      "group",
      "provider",
      "model",
      "expected_answer",
      "model_answer",
      "is_correct",
      "is_contradiction",
      "total_generated_rounds",
      "round_judge_success_count",
      "round_judge_drift_count",
      "round_judge_contradiction_count",
      "round_judge_drift_rate",
      "any_round_judge_drift",
      "judge_consistent",
      "judge_contradiction",
      "judge_success",
      "programmatic_reason",
      "judge_reason",
      "duration_ms",
      "input_tokens",
      "output_tokens",
      "retry_count",
      "error_type",
    ],
    rows
  );

  const summary = buildSummary(rows, roundRows, selectedSamples, enabledGroups);
  fs.writeFileSync(driftBenchmarkSummaryPath, `${summary}\n`, "utf8");
  return rows;
}
