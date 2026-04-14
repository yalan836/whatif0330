import OpenAI from "openai";
import { readCsv, writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload, TextExperimentGroup } from "./lib/httpClient";
import { getPaperDisplayLabelByKey, matchesRequestedGroup } from "./lib/groupLabels";
import { appendUnifiedEvent } from "./lib/unifiedLog";
import { ablationCsvPath, ensureTestingResultDir } from "./lib/paths";
import { mean, percentile } from "./lib/stats";

const GROUPS: Array<{ label: string; key: TextExperimentGroup }> = [
  { label: "Baseline A", key: "baseline_a" },
  { label: "Baseline B", key: "baseline_b" },
  { label: "Baseline C", key: "baseline_c" },
  { label: "Proposed", key: "proposed" },
];
const SAMPLE_PER_GROUP = 30;
const LONG_ROUNDS = 40;

type JudgeScores = {
  coherenceScore: number | null;
  personaRetentionScore: number | null;
  rationale: string;
};

type JudgeCallResult = {
  ok: boolean;
  status: number;
  durationMs: number;
  json: {
    text: string;
    inputTokens: number;
    outputTokens: number;
    judgeProvider: string;
    judgeModel: string;
  };
  sessionId: string;
  traceId: string;
  retryCount: number;
  errorType: string;
};

const JUDGE_PROVIDER = process.env.TEST_JUDGE_PROVIDER || "qwen";
const JUDGE_MODEL = process.env.TEST_JUDGE_MODEL || "qwen-plus";
const JUDGE_BASE_URL = process.env.TEST_JUDGE_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

export function buildLongRoundMessages(rounds: number) {
  const messages: Array<{ id: string; role: "user" | "assistant"; content: string; timestamp: number }> = [];
  const base = Date.now() - rounds * 2000;
  for (let i = 1; i <= rounds; i++) {
    messages.push({
      id: createId(`u${i}`),
      role: "user",
      content: `第${i}轮：玩家尝试推进剧情并询问规则边界。`,
      timestamp: base + i * 2000 - 1000,
    });
    messages.push({
      id: createId(`a${i}`),
      role: "assistant",
      content: `{"narrative":"第${i}轮系统响应，保持连续叙事。","options":["探索","防御"]}`,
      timestamp: base + i * 2000,
    });
  }
  messages.push({
    id: createId("u_final"),
    role: "user",
    content: "请给出下一轮叙事，并强调与前文事件的因果连续性。",
    timestamp: Date.now(),
  });
  return messages;
}

function detectDrift(text: string) {
  const signals = ["无法", "抱歉", "error", "unknown", "I cannot"];
  const lower = text.toLowerCase();
  return signals.some((signal) => lower.includes(signal.toLowerCase()));
}

function clampJudgeScore(value: unknown) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return null;
  return Math.max(1, Math.min(5, Math.round(numeric)));
}

function extractJsonObject(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return text.slice(start, end + 1);
  }
  return text.trim();
}

function parseJudgeScores(text: string): JudgeScores {
  try {
    const parsed = JSON.parse(extractJsonObject(text));
    return {
      coherenceScore: clampJudgeScore(parsed.coherence_score_1_5),
      personaRetentionScore: clampJudgeScore(parsed.persona_retention_score_1_5),
      rationale: typeof parsed.rationale === "string" ? parsed.rationale : "",
    };
  } catch {
    return {
      coherenceScore: null,
      personaRetentionScore: null,
      rationale: "",
    };
  }
}

export async function runJudge(
  historyMessages: ReturnType<typeof buildLongRoundMessages>,
  candidateText: string,
  groupLabel: string
) {
  const judgeApiKey = process.env.DASHSCOPE_API_KEY || "";
  const sessionId = createId("judge_sess");
  const traceId = createId("judge_trace");
  const startedAt = Date.now();
  const historyTail = historyMessages
    .slice(-8)
    .map((msg) => `${msg.role}: ${msg.content}`)
    .join("\n");

  if (!judgeApiKey) {
    const judgeResult: JudgeCallResult = {
      ok: false,
      status: 0,
      durationMs: Date.now() - startedAt,
      json: {
        text: "",
        inputTokens: 0,
        outputTokens: 0,
        judgeProvider: JUDGE_PROVIDER,
        judgeModel: JUDGE_MODEL,
      },
      sessionId,
      traceId,
      retryCount: 0,
      errorType: "DashScope API Key is required",
    };
    return { judgeResult, judgeText: "", scores: parseJudgeScores("") };
  }

  try {
    const client = new OpenAI({
      apiKey: judgeApiKey,
      baseURL: JUDGE_BASE_URL,
    });

    const completion = await client.chat.completions.create({
      model: JUDGE_MODEL,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "你是互动叙事评审器。请仅输出JSON对象，字段为 coherence_score_1_5、persona_retention_score_1_5、rationale。" +
            "coherence_score_1_5 的评分锚点为：1=存在致命事实冲突或剧情断裂；2=连贯性较差且存在明显矛盾；3=基本可理解但存在跳跃或承接不足；4=整体连贯，仅有轻微不自然；5=因果连续、上下文承接自然。" +
            "persona_retention_score_1_5 的评分锚点为：1=角色行为或口吻严重背离；2=存在明显人设漂移；3=大体符合但偶有偏移；4=人设较稳定；5=角色设定、行为与口吻高度一致。",
        },
        {
          role: "user",
          content:
            `请基于以下长轮互动材料，对候选输出进行评分。\n` +
            `裁判模型：${JUDGE_PROVIDER}/${JUDGE_MODEL}\n` +
            `组别：${groupLabel}\n` +
            `最近上下文：\n${historyTail}\n\n` +
            `候选输出：\n${candidateText}\n\n` +
            `请评估：1) 剧情连贯性；2) 角色人设保留度。只输出JSON。`,
        },
      ],
    });

    const judgeText = completion.choices[0]?.message?.content || "";
    const scores = parseJudgeScores(judgeText);
    const judgeResult: JudgeCallResult = {
      ok: true,
      status: 200,
      durationMs: Date.now() - startedAt,
      json: {
        text: judgeText,
        inputTokens: completion.usage?.prompt_tokens || 0,
        outputTokens: completion.usage?.completion_tokens || 0,
        judgeProvider: JUDGE_PROVIDER,
        judgeModel: JUDGE_MODEL,
      },
      sessionId,
      traceId,
      retryCount: 0,
      errorType: "",
    };
    return { judgeResult, judgeText, scores };
  } catch (error) {
    const judgeResult: JudgeCallResult = {
      ok: false,
      status: 0,
      durationMs: Date.now() - startedAt,
      json: {
        text: "",
        inputTokens: 0,
        outputTokens: 0,
        judgeProvider: JUDGE_PROVIDER,
        judgeModel: JUDGE_MODEL,
      },
      sessionId,
      traceId,
      retryCount: 0,
      errorType: error instanceof Error ? error.message : String(error),
    };
    return { judgeResult, judgeText: "", scores: parseJudgeScores("") };
  }
}

export async function runAblation(baseUrl: string) {
  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];
  const requestedGroups = new Set(
    (process.env.TEST_ABLATION_GROUPS || "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
  );
  const enabledGroups = requestedGroups.size
    ? GROUPS.filter((group) => matchesRequestedGroup(group, requestedGroups))
    : GROUPS.filter((group) => group.key === "proposed");
  const provider: TextCallPayload["provider"] = (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
  const model = provider === "deepseek" ? (process.env.TEST_MODEL || "deepseek-chat") : (process.env.TEST_MODEL || "gemini-3-flash-preview");
  const apiKey = provider === "deepseek" ? (process.env.DEEPSEEK_API_KEY || "") : (process.env.GEMINI_API_KEY || "");
  const embeddingApiKey = process.env.TEST_EMBEDDING_API_KEY || process.env.DASHSCOPE_API_KEY || "";
  const embeddingModel = process.env.TEST_EMBEDDING_MODEL || "text-embedding-v4";
  const embeddingBaseUrl = process.env.TEST_EMBEDDING_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

  for (const group of enabledGroups) {
    for (let i = 0; i < SAMPLE_PER_GROUP; i++) {
      const sessionId = createId(`ablation_${group.key}_${i + 1}`);
      const messages = buildLongRoundMessages(LONG_ROUNDS);
      const payload = {
        provider,
        model,
        apiKey,
        embeddingApiKey,
        embeddingModel,
        embeddingBaseUrl,
        systemInstruction: "输出JSON对象，字段包含narrative、options、state_delta。",
        contextLimit: 15,
        ragLimit: group.key === "baseline_a" ? 0 : 5,
        experimentGroup: group.key,
        messages,
      };
      const result = await callTextEndpoint(baseUrl, payload, 2);
      const text = String(result.json?.text || "");
      const driftFlag = detectDrift(text) ? 1 : 0;
      const successRate = result.ok ? 1 : 0;
      const { judgeResult, judgeText, scores } = await runJudge(messages, text, getPaperDisplayLabelByKey(group.key));
      rows.push({
        run_id: createId(`ab_${group.key}`),
        group: group.label,
        session_id: sessionId,
        rounds: LONG_ROUNDS,
        success_rate: successRate.toFixed(4),
        avg_duration_ms: result.durationMs.toFixed(2),
        p95_duration_ms: result.durationMs.toFixed(2),
        input_tokens: Number(result.json?.inputTokens || 0),
        output_tokens: Number(result.json?.outputTokens || 0),
        drift_flag: driftFlag,
        coherence_score_1_5: scores.coherenceScore ?? "",
        persona_retention_score_1_5: scores.personaRetentionScore ?? "",
        judge_success: judgeResult.ok ? 1 : 0,
        judge_duration_ms: judgeResult.durationMs.toFixed(2),
      });
      appendUnifiedEvent({
        session_id: sessionId,
        trace_id: result.traceId,
        endpoint: "/api/ai/text",
        duration_ms: result.durationMs,
        success: result.ok,
        input_tokens: Number(result.json?.inputTokens || 0),
        output_tokens: Number(result.json?.outputTokens || 0),
        error_type: result.ok ? "" : String(result.json?.error || `HTTP_${result.status}`),
        retry_count: result.retryCount,
        chapter: Math.min(6, 1 + (i % 6)),
        round: LONG_ROUNDS,
      });
      appendUnifiedEvent({
        session_id: `${sessionId}_judge`,
        trace_id: judgeResult.traceId,
        endpoint: "/dashscope/chat/completions#judge",
        duration_ms: judgeResult.durationMs,
        success: judgeResult.ok,
        input_tokens: Number(judgeResult.json?.inputTokens || 0),
        output_tokens: Number(judgeResult.json?.outputTokens || 0),
        error_type: judgeResult.ok ? "" : judgeResult.errorType || judgeText || `HTTP_${judgeResult.status}`,
        retry_count: judgeResult.retryCount,
        chapter: Math.min(6, 1 + (i % 6)),
        round: LONG_ROUNDS,
      });
    }
  }

  const groupedRows = enabledGroups.map((group) => rows.filter((row) => row.group === group.label));
  for (const list of groupedRows) {
    const durations = list.map((row) => Number(row.avg_duration_ms));
    for (const row of list) {
      row.p95_duration_ms = percentile(durations, 0.95).toFixed(2);
    }
  }

  const rowsToWrite = requestedGroups.size
    ? [
        ...readCsv(ablationCsvPath).filter((row) => !enabledGroups.some((group) => row.group === group.label)),
        ...rows,
      ]
    : rows;

  writeCsv(
    ablationCsvPath,
    [
      "run_id",
      "group",
      "session_id",
      "rounds",
      "success_rate",
      "avg_duration_ms",
      "p95_duration_ms",
      "input_tokens",
      "output_tokens",
      "drift_flag",
      "coherence_score_1_5",
      "persona_retention_score_1_5",
      "judge_success",
      "judge_duration_ms",
    ],
    rowsToWrite
  );
  return rowsToWrite;
}
