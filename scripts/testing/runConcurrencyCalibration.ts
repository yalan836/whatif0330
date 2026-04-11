import fs from "fs";
import path from "path";
import { monitorEventLoopDelay, performance } from "perf_hooks";
import { writeCsv } from "./lib/csv";
import { callTextEndpoint, createId, TextCallPayload } from "./lib/httpClient";
import { ensureTestingResultDir, testingResultsDir } from "./lib/paths";

const CONCURRENCY_LEVELS = [1, 2, 4, 8, 16];
const REQUEST_LIMIT = 500;
const SAMPLE_INTERVAL_MS = 50;
const WINDOW_MS = 2 * 60 * 1000;

function buildPayload(): TextCallPayload {
  const now = Date.now();
  return {
    provider: "deepseek",
    model: "static-benchmark",
    apiKey: "local-benchmark",
    systemInstruction: "Return JSON only.",
    contextLimit: 15,
    ragLimit: 5,
    experimentGroup: "proposed",
    messages: [
      { id: createId("m"), role: "user", content: "hello", timestamp: now - 2000 },
      { id: createId("m"), role: "assistant", content: "{\"narrative\":\"ok\",\"options\":[\"continue\"]}", timestamp: now - 1000 },
      { id: createId("m"), role: "user", content: "next", timestamp: now },
    ],
  };
}

export async function runConcurrencyCalibration(baseUrl: string) {
  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];
  const outputPath = path.join(testingResultsDir, "concurrency_calibration_results.csv");

  for (const concurrency of CONCURRENCY_LEVELS) {
    let completed = 0;
    let successCount = 0;
    let failCount = 0;
    const latencies: number[] = [];
    let counter = 0;
    const startedAt = performance.now();
    const cpuStarted = process.cpuUsage();
    const eventLoopDelay = monitorEventLoopDelay({ resolution: 10 });
    eventLoopDelay.enable();

    let peakRssMb = process.memoryUsage().rss / 1024 / 1024;
    let peakHeapMb = process.memoryUsage().heapUsed / 1024 / 1024;
    const sampler = setInterval(() => {
      const memory = process.memoryUsage();
      peakRssMb = Math.max(peakRssMb, memory.rss / 1024 / 1024);
      peakHeapMb = Math.max(peakHeapMb, memory.heapUsed / 1024 / 1024);
    }, SAMPLE_INTERVAL_MS);

    const worker = async () => {
      while (true) {
        const index = counter++;
        if (index >= REQUEST_LIMIT) return;
        if (performance.now() - startedAt > WINDOW_MS) return;
        const result = await callTextEndpoint(baseUrl, buildPayload(), 0);
        completed += 1;
        latencies.push(result.durationMs);
        if (result.ok) successCount += 1;
        else failCount += 1;
      }
    };

    await Promise.all(Array.from({ length: concurrency }).map(() => worker()));
    clearInterval(sampler);
    eventLoopDelay.disable();
    const cpuUsed = process.cpuUsage(cpuStarted);
    const elapsedSeconds = Math.max(0.001, (performance.now() - startedAt) / 1000);

    rows.push({
      run_id: createId(`calibration_${concurrency}`),
      endpoint_type: "local_static_text",
      concurrency,
      total_requests: completed,
      success_count: successCount,
      fail_count: failCount,
      throughput_rps: (completed / elapsedSeconds).toFixed(4),
      p50_ms: percentile(latencies, 0.5).toFixed(2),
      p95_ms: percentile(latencies, 0.95).toFixed(2),
      avg_ms: mean(latencies).toFixed(2),
      peak_rss_mb: peakRssMb.toFixed(2),
      peak_heap_mb: peakHeapMb.toFixed(2),
      cpu_user_ms: (cpuUsed.user / 1000).toFixed(2),
      cpu_system_ms: (cpuUsed.system / 1000).toFixed(2),
      event_loop_max_ms: (eventLoopDelay.max / 1e6).toFixed(2),
    });
  }

  writeCsv(
    outputPath,
    [
      "run_id",
      "endpoint_type",
      "concurrency",
      "total_requests",
      "success_count",
      "fail_count",
      "throughput_rps",
      "p50_ms",
      "p95_ms",
      "avg_ms",
      "peak_rss_mb",
      "peak_heap_mb",
      "cpu_user_ms",
      "cpu_system_ms",
      "event_loop_max_ms",
    ],
    rows
  );

  const summaryPath = path.join(testingResultsDir, "concurrency_calibration_summary.md");
  const maxThroughputRow = [...rows]
    .map((row) => ({ ...row, throughput_rps_num: Number(row.throughput_rps) }))
    .sort((a, b) => Number(b.throughput_rps_num) - Number(a.throughput_rps_num))[0];
  const summary = [
    "# Concurrency Calibration Summary",
    "",
    `- Endpoint: \`${baseUrl}/api/ai/text\``,
    `- Request limit per concurrency level: ${REQUEST_LIMIT}`,
    `- Max observed throughput: ${maxThroughputRow?.throughput_rps ?? "n/a"} rps at concurrency ${maxThroughputRow?.concurrency ?? "n/a"}`,
    `- Max observed RSS: ${Math.max(...rows.map((row) => Number(row.peak_rss_mb))).toFixed(2)} MB`,
    `- Max observed heapUsed: ${Math.max(...rows.map((row) => Number(row.peak_heap_mb))).toFixed(2)} MB`,
    `- Max observed event-loop delay: ${Math.max(...rows.map((row) => Number(row.event_loop_max_ms))).toFixed(2)} ms`,
  ].join("\n");
  fs.writeFileSync(summaryPath, `${summary}\n`, "utf8");

  return rows;
}

function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function percentile(values: number[], p: number) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[index];
}

const baseUrl = process.env.TEST_BASE_URL || "http://127.0.0.1:3301";

runConcurrencyCalibration(baseUrl)
  .then(() => {
    console.log("Concurrency calibration completed.");
  })
  .catch((error) => {
    console.error("Concurrency calibration failed:", error);
    process.exit(1);
  });
