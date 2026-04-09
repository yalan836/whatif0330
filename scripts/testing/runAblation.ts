import { writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload, TextExperimentGroup } from "./lib/httpClient";
import { appendUnifiedEvent } from "./lib/unifiedLog";
import { ablationCsvPath, ensureTestingResultDir } from "./lib/paths";
import { mean, percentile } from "./lib/stats";

const GROUPS: Array<{ label: string; key: TextExperimentGroup }> = [
  { label: "Baseline A", key: "baseline_a" },
  { label: "Baseline B", key: "baseline_b" },
  { label: "Proposed", key: "proposed" },
];
const SAMPLE_PER_GROUP = 30;
const LONG_ROUNDS = 22;

function buildLongRoundMessages(rounds: number) {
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

export async function runAblation(baseUrl: string) {
  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];
  const provider: TextCallPayload["provider"] = (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
  const model = provider === "deepseek" ? (process.env.TEST_MODEL || "deepseek-chat") : (process.env.TEST_MODEL || "gemini-3-flash-preview");
  const apiKey = provider === "deepseek" ? (process.env.DEEPSEEK_API_KEY || "") : (process.env.GEMINI_API_KEY || "");

  for (const group of GROUPS) {
    for (let i = 0; i < SAMPLE_PER_GROUP; i++) {
      const sessionId = createId(`ablation_${group.key}_${i + 1}`);
      const payload = {
        provider,
        model,
        apiKey,
        systemInstruction: "输出JSON对象，字段包含narrative、options、state_delta。",
        contextLimit: group.key === "baseline_a" ? 999 : 15,
        ragLimit: group.key === "baseline_a" ? 0 : 5,
        experimentGroup: group.key,
        messages: buildLongRoundMessages(LONG_ROUNDS),
      };
      const result = await callTextEndpoint(baseUrl, payload, 1);
      const text = String(result.json?.text || "");
      const driftFlag = detectDrift(text) ? 1 : 0;
      const successRate = result.ok ? 1 : 0;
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
    }
  }

  const groupedRows = GROUPS.map((group) => rows.filter((row) => row.group === group.label));
  for (const list of groupedRows) {
    const durations = list.map((row) => Number(row.avg_duration_ms));
    for (const row of list) {
      row.p95_duration_ms = percentile(durations, 0.95).toFixed(2);
    }
  }

  writeCsv(
    ablationCsvPath,
    ["run_id", "group", "session_id", "rounds", "success_rate", "avg_duration_ms", "p95_duration_ms", "input_tokens", "output_tokens", "drift_flag"],
    rows
  );
  return rows;
}
