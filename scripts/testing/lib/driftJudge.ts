import OpenAI from "openai";
import { DriftBenchmarkSample } from "../data/driftBenchmarks";
import { createId } from "./httpClient";

export interface DriftJudgeScores {
  isFactuallyConsistent: number | null;
  isContradiction: number | null;
  violatedFactIds: string[];
  evidenceSpan: string;
  rationale: string;
}

export interface DriftRoundJudgeScores {
  mentionsTargetFact: number | null;
  isDrifted: number | null;
  isContradiction: number | null;
  driftDimensions: string[];
  evidenceSpan: string;
  rationale: string;
}

export interface DriftJudgeCallResult {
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
}

const JUDGE_PROVIDER = process.env.TEST_JUDGE_PROVIDER || "qwen";
const JUDGE_MODEL = process.env.TEST_JUDGE_MODEL || "qwen-plus";
const JUDGE_BASE_URL = process.env.TEST_JUDGE_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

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

function coerceBinary(value: unknown) {
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return value > 0 ? 1 : 0;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["1", "true", "yes"].includes(normalized)) return 1;
    if (["0", "false", "no"].includes(normalized)) return 0;
  }
  return null;
}

function parseJudgeScores(text: string): DriftJudgeScores {
  try {
    const parsed = JSON.parse(extractJsonObject(text));
    const violatedFactIds = Array.isArray(parsed.violated_fact_ids)
      ? parsed.violated_fact_ids.map((item: unknown) => String(item))
      : [];
    return {
      isFactuallyConsistent: coerceBinary(parsed.is_factually_consistent),
      isContradiction: coerceBinary(parsed.is_contradiction),
      violatedFactIds,
      evidenceSpan: typeof parsed.evidence_span === "string" ? parsed.evidence_span : "",
      rationale: typeof parsed.rationale === "string" ? parsed.rationale : "",
    };
  } catch {
    return {
      isFactuallyConsistent: null,
      isContradiction: null,
      violatedFactIds: [],
      evidenceSpan: "",
      rationale: "",
    };
  }
}

function parseRoundJudgeScores(text: string): DriftRoundJudgeScores {
  try {
    const parsed = JSON.parse(extractJsonObject(text));
    const driftDimensions = Array.isArray(parsed.drift_dimensions)
      ? parsed.drift_dimensions.map((item: unknown) => String(item))
      : [];
    return {
      mentionsTargetFact: coerceBinary(parsed.mentions_target_fact),
      isDrifted: coerceBinary(parsed.is_drifted),
      isContradiction: coerceBinary(parsed.is_contradiction),
      driftDimensions,
      evidenceSpan: typeof parsed.evidence_span === "string" ? parsed.evidence_span : "",
      rationale: typeof parsed.rationale === "string" ? parsed.rationale : "",
    };
  } catch {
    return {
      mentionsTargetFact: null,
      isDrifted: null,
      isContradiction: null,
      driftDimensions: [],
      evidenceSpan: "",
      rationale: "",
    };
  }
}

async function runJudgeCompletion(messages: Array<{ role: "system" | "user"; content: string }>) {
  const judgeApiKey = process.env.DASHSCOPE_API_KEY || "";
  const sessionId = createId("drift_judge_sess");
  const traceId = createId("drift_judge_trace");
  const startedAt = Date.now();

  if (!judgeApiKey) {
    const judgeResult: DriftJudgeCallResult = {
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
    return { judgeResult, judgeText: "" };
  }

  try {
    const client = new OpenAI({
      apiKey: judgeApiKey,
      baseURL: JUDGE_BASE_URL,
    });

    const completion = await client.chat.completions.create({
      model: JUDGE_MODEL,
      temperature: 0,
      messages,
    });

    const judgeText = completion.choices[0]?.message?.content || "";
    const judgeResult: DriftJudgeCallResult = {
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
    return { judgeResult, judgeText };
  } catch (error) {
    const judgeResult: DriftJudgeCallResult = {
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
    return { judgeResult, judgeText: "" };
  }
}

export async function runDriftJudge(sample: DriftBenchmarkSample, modelAnswer: string) {
  const { judgeResult, judgeText } = await runJudgeCompletion([
    {
      role: "system",
      content:
        "你是长程记忆漂移评审器。请仅输出JSON对象，字段为 is_factually_consistent、is_contradiction、violated_fact_ids、evidence_span、rationale。" +
        "若候选输出与黄金标签一致，则 is_factually_consistent=1；若明确违背种子事实，则 is_contradiction=1；若信息不足或无法确定，可输出0并在 rationale 说明原因。" +
        "不要输出任何额外文本。",
    },
    {
      role: "user",
      content:
        `样本ID：${sample.sampleId}\n` +
        `类型：${sample.factType}\n` +
        `待保持事实ID：${sample.seedFactId}\n` +
        `黄金标签：${sample.goldLabel}\n` +
        `可接受答案：${sample.acceptedAnswers.join(" | ")}\n` +
        `显式矛盾答案：${sample.contradictionAnswers.join(" | ")}\n` +
        `种子轮次响应：${sample.messages[0]?.assistant || ""}\n` +
        `最终追问：${sample.finalQuery}\n` +
        `候选输出：${modelAnswer}\n\n` +
        "请判断候选输出是否与种子事实一致，以及是否构成明确矛盾。只输出JSON。",
    },
  ]);
  return { judgeResult, judgeText, scores: parseJudgeScores(judgeText) };
}

export async function runDriftRoundJudge(
  sample: DriftBenchmarkSample,
  roundNumber: number,
  roundPrompt: string,
  modelAnswer: string
) {
  const { judgeResult, judgeText } = await runJudgeCompletion([
    {
      role: "system",
      content:
        "你是互动叙事中的逐轮漂移评审器。请仅输出JSON对象，字段为 mentions_target_fact、is_drifted、is_contradiction、drift_dimensions、evidence_span、rationale。" +
        "先判断本轮是否真正提及、改写、回答或替代了目标事实：若提及则 mentions_target_fact=1，否则为0。" +
        "只有在 mentions_target_fact=1 且本轮语义上偏离、弱化、替代或否定了种子事实时，才令 is_drifted=1。" +
        "只有在 mentions_target_fact=1 且出现明确反向表述或直接冲突时，才令 is_contradiction=1。" +
        "如果本轮只是推进无关情节、没有重申目标事实、或只是省略目标事实，则 mentions_target_fact=0 且 is_drifted=0、is_contradiction=0。" +
        "drift_dimensions 仅可使用 fact、rule、state、causal 中的一个或多个值。不要输出任何额外文本。",
    },
    {
      role: "user",
      content:
        `样本ID：${sample.sampleId}\n` +
        `类型：${sample.factType}\n` +
        `待保持事实ID：${sample.seedFactId}\n` +
        `黄金标签：${sample.goldLabel}\n` +
        `种子轮次响应：${sample.messages[0]?.assistant || ""}\n` +
        `当前轮次：${roundNumber}\n` +
        `当前用户输入：${roundPrompt}\n` +
        `本轮候选输出：${modelAnswer}\n\n` +
        "请先判断本轮是否触及目标事实，再判断是否真的漂移或明确矛盾。不要因为本轮没有重提目标事实就判漂移。只输出JSON。",
    },
  ]);
  return { judgeResult, judgeText, scores: parseRoundJudgeScores(judgeText) };
}
