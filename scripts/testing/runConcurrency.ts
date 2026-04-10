import { writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload } from "./lib/httpClient";
import { appendUnifiedEvent } from "./lib/unifiedLog";
import { concurrencyCsvPath, ensureTestingResultDir } from "./lib/paths";
import { mean, percentile } from "./lib/stats";

const CONCURRENCY_LEVELS = [1, 2, 4, 8, 16];
const REQUEST_LIMIT = 50;
const WINDOW_MS = 10 * 60 * 1000;

function buildPayload() {
  const now = Date.now();
  const provider: TextCallPayload["provider"] = (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
  const model = provider === "deepseek" ? (process.env.TEST_MODEL || "deepseek-chat") : (process.env.TEST_MODEL || "gemini-3-flash-preview");
  const apiKey = provider === "deepseek" ? (process.env.DEEPSEEK_API_KEY || "") : (process.env.GEMINI_API_KEY || "");
  return {
    provider,
    model,
    apiKey,
    systemInstruction: "你是互动叙事引擎，输出JSON对象，包含narrative和options字段。",
    contextLimit: 15,
    ragLimit: 5,
    experimentGroup: "proposed" as const,
    messages: [
      { id: createId("m"), role: "user" as const, content: "请继续故事，突出环境变化。", timestamp: now - 4000 },
      { id: createId("m"), role: "assistant" as const, content: "{\"narrative\":\"雾气渐浓。\",\"options\":[\"前进\",\"观察\"]}", timestamp: now - 3000 },
      { id: createId("m"), role: "user" as const, content: "加入一个新冲突并给两个选择。", timestamp: now - 2000 },
    ],
  };
}

export async function runConcurrency(baseUrl: string) {
  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];

  for (const concurrency of CONCURRENCY_LEVELS) {
    const runId = createId(`concurrency_${concurrency}`);
    let successCount = 0;
    let failCount = 0;
    let completed = 0;
    let totalRetries = 0;
    let rateLimitedCount = 0;
    const latencies: number[] = [];
    const startedAt = performance.now();
    let counter = 0;

    const worker = async () => {
      while (true) {
        const index = counter++;
        if (index >= REQUEST_LIMIT) return;
        if (performance.now() - startedAt > WINDOW_MS) return;
        const payload = buildPayload();
        const result = await callTextEndpoint(baseUrl, payload, 2);
        completed += 1;
        totalRetries += result.retryCount;
        rateLimitedCount += result.rateLimitedHits;
        if (result.ok) {
          successCount += 1;
          latencies.push(result.durationMs);
        } else {
          failCount += 1;
          latencies.push(result.durationMs);
        }
        appendUnifiedEvent({
          session_id: result.sessionId,
          trace_id: result.traceId,
          endpoint: "/api/ai/text",
          duration_ms: result.durationMs,
          success: result.ok,
          input_tokens: Number(result.json?.inputTokens || 0),
          output_tokens: Number(result.json?.outputTokens || 0),
          error_type: result.ok ? "" : result.errorType,
          retry_count: result.retryCount,
          chapter: 1,
          round: 1,
        });
      }
    };

    await Promise.all(Array.from({ length: concurrency }).map(() => worker()));
    const elapsedSeconds = Math.max(1, (performance.now() - startedAt) / 1000);
    rows.push({
      run_id: runId,
      concurrency,
      total_requests: completed,
      success_count: successCount,
      fail_count: failCount,
      total_retries: totalRetries,
      rate_limited_count: rateLimitedCount,
      throughput_rps: (completed / elapsedSeconds).toFixed(4),
      p50_ms: percentile(latencies, 0.5).toFixed(2),
      p95_ms: percentile(latencies, 0.95).toFixed(2),
      p99_ms: percentile(latencies, 0.99).toFixed(2),
      avg_ms: mean(latencies).toFixed(2),
    });
  }

  writeCsv(
    concurrencyCsvPath,
    ["run_id", "concurrency", "total_requests", "success_count", "fail_count", "total_retries", "rate_limited_count", "throughput_rps", "p50_ms", "p95_ms", "p99_ms", "avg_ms"],
    rows
  );
  return rows;
}
