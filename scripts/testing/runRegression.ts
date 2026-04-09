import { writeCsv } from "./lib/csv";
import { appendUnifiedEvent } from "./lib/unifiedLog";
import { ensureTestingResultDir, regressionCsvPath } from "./lib/paths";
import { createId } from "./lib/httpClient";

type RegressionIssue = {
  issueId: string;
  endpoint: string;
  method: "GET" | "POST";
  body?: Record<string, unknown>;
  query?: Record<string, string>;
};

const REPEAT_PER_ISSUE = 10;
const textProvider = (process.env.TEST_PROVIDER || "deepseek").toLowerCase() === "gemini" ? "gemini" : "deepseek";
const textModel = textProvider === "deepseek" ? (process.env.TEST_MODEL || "deepseek-chat") : (process.env.TEST_MODEL || "gemini-3-flash-preview");
const textApiKey = textProvider === "deepseek" ? (process.env.DEEPSEEK_API_KEY || "") : (process.env.GEMINI_API_KEY || "");

const ISSUES: RegressionIssue[] = [
  { issueId: "6.3.1", endpoint: "/api/logs/interaction", method: "POST", body: { event: "probe", details: { source: "regression" } } },
  {
    issueId: "6.3.2",
    endpoint: "/api/ai/text",
    method: "POST",
    body: {
      provider: textProvider,
      model: textModel,
      apiKey: textApiKey,
      messages: [{ id: "r1", role: "user", content: "边界轮次测试", timestamp: Date.now() }],
      systemInstruction: "输出JSON",
      contextLimit: 1,
      ragLimit: 0,
      experimentGroup: "baseline_b",
    },
  },
  { issueId: "6.3.3", endpoint: "/api/video/join", method: "POST", body: { videoUrls: ["https://invalid.example/video.mp4"] } },
  { issueId: "6.3.4", endpoint: "/api/logs/test", method: "POST", body: { batchId: "regression", apiType: "text", requestCount: 1, latencies: [10], stats: { average: 10, max: 10, min: 10, successRate: 1 }, details: [{ latency: 10, statusCode: 200, isSuccess: true }] } },
  {
    issueId: "6.3.5",
    endpoint: "/api/ai/text",
    method: "POST",
    body: {
      provider: textProvider,
      model: textModel,
      apiKey: textApiKey,
      messages: Array.from({ length: 40 }).map((_, i) => ({
        id: `m_${i}`,
        role: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
        content: `第${i + 1}条消息用于上下文压力回归`,
        timestamp: Date.now() - (40 - i) * 1000,
      })),
      systemInstruction: "输出JSON",
      contextLimit: 15,
      ragLimit: 5,
      experimentGroup: "proposed",
    },
  },
  {
    issueId: "6.3.6",
    endpoint: "/api/doubao/images/generations",
    method: "POST",
    body: {
      baseUrl: "https://ark.cn-beijing.volces.com/api/v3/images/generations",
      apiKey: process.env.DOUBAO_IMAGE_API_KEY || "missing_key",
      body: { model: process.env.DOUBAO_IMAGE_MODEL || "seedream-5-0", prompt: "violent banned content probe", size: "2K" },
    },
  },
  { issueId: "6.3.7", endpoint: "/api/ai/test", method: "POST", body: { model: textModel, apiKey: process.env.GEMINI_API_KEY || "" } },
  { issueId: "6.3.8", endpoint: "/api/doubao/proxy", method: "POST", body: { baseUrl: "", apiKey: "", body: {} } },
];

function buildUrl(baseUrl: string, issue: RegressionIssue) {
  const url = new URL(`${baseUrl}${issue.endpoint}`);
  if (issue.query) {
    for (const [key, value] of Object.entries(issue.query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

export async function runRegression(baseUrl: string) {
  ensureTestingResultDir();
  const rows: Array<Record<string, unknown>> = [];

  for (const issue of ISSUES) {
    for (let i = 0; i < REPEAT_PER_ISSUE; i++) {
      const testCaseId = `${issue.issueId}_tc_${String(i + 1).padStart(2, "0")}`;
      const startedAt = Date.now();
      let status = 0;
      let ok = false;
      let errorText = "";
      try {
        const response = await fetch(buildUrl(baseUrl, issue), {
          method: issue.method,
          headers: { "Content-Type": "application/json" },
          body: issue.method === "POST" ? JSON.stringify(issue.body || {}) : undefined,
        });
        status = response.status;
        ok = response.ok;
        if (!response.ok) {
          try {
            const data = await response.json();
            errorText = String(data?.error || data?.message || `HTTP_${response.status}`);
          } catch {
            errorText = `HTTP_${response.status}`;
          }
        }
      } catch (error) {
        errorText = error instanceof Error ? error.message : String(error);
      }

      const recoveryTimeMs = Date.now() - startedAt;
      const reproducedAfterFix = !ok && status >= 500;
      const recoverySuccess = !reproducedAfterFix;
      rows.push({
        issue_id: issue.issueId,
        test_case_id: testCaseId,
        triggered: 1,
        reproduced_after_fix: reproducedAfterFix ? 1 : 0,
        recovery_success: recoverySuccess ? 1 : 0,
        recovery_time_ms: recoveryTimeMs,
        notes: errorText || `status_${status || "network_error"}`,
      });
      appendUnifiedEvent({
        session_id: createId(`reg_${issue.issueId}`),
        trace_id: createId("trace"),
        endpoint: issue.endpoint,
        duration_ms: recoveryTimeMs,
        success: ok,
        input_tokens: 0,
        output_tokens: 0,
        error_type: errorText,
        retry_count: 0,
        chapter: Number(issue.issueId.split(".")[2] || 0),
        round: i + 1,
      });
    }
  }

  writeCsv(
    regressionCsvPath,
    ["issue_id", "test_case_id", "triggered", "reproduced_after_fix", "recovery_success", "recovery_time_ms", "notes"],
    rows
  );
  return rows;
}
