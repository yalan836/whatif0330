export type TextExperimentGroup = "baseline_a" | "baseline_b" | "baseline_c" | "proposed";

export interface TextCallPayload {
  provider?: "gemini" | "deepseek";
  model?: string;
  apiKey?: string;
  embeddingApiKey?: string;
  embeddingModel?: string;
  embeddingBaseUrl?: string;
  messages: Array<{ id: string; role: "user" | "assistant" | "system"; content: string; timestamp: number }>;
  systemInstruction: string;
  contextLimit: number;
  ragLimit: number;
  experimentGroup?: TextExperimentGroup;
  retrievalScoring?: {
    relevanceWeight?: number;
    recencyWeight?: number;
    roleFactorWeight?: number;
    roleWeights?: Partial<Record<"user" | "assistant" | "system", number>>;
  };
}

export interface TextCallResult {
  ok: boolean;
  status: number;
  durationMs: number;
  json: any;
  sessionId: string;
  traceId: string;
  retryCount: number;
  errorType: string;
  rateLimitedHits: number;
}

export function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(retryAfter: string | null) {
  if (!retryAfter) return null;
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1000;
  }
  const retryDate = Date.parse(retryAfter);
  if (!Number.isNaN(retryDate)) {
    return Math.max(0, retryDate - Date.now());
  }
  return null;
}

function shouldRetryStatus(status: number) {
  return status === 429 || status >= 500;
}

const REQUEST_TIMEOUT_MS = 20000;

export async function callTextEndpoint(
  baseUrl: string,
  payload: TextCallPayload,
  maxRetries = 1
): Promise<TextCallResult> {
  const sessionId = createId("sess");
  const traceId = createId("trace");
  const endpoint = `${baseUrl}/api/ai/text`;
  let retryCount = 0;
  let lastError: unknown = null;
  const startedAt = performance.now();
  let rateLimitedHits = 0;

  while (retryCount <= maxRetries) {
    const requestStart = performance.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
          "x-trace-id": traceId,
          "x-request-id": createId("req"),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      let json: any = {};
      try {
        json = await response.json();
      } catch {
        json = {};
      }
      if (response.ok) {
        return {
          ok: true,
          status: response.status,
          durationMs: performance.now() - requestStart,
          json,
          sessionId,
          traceId,
          retryCount,
          errorType: "",
          rateLimitedHits,
        };
      }
      if (response.status === 429) {
        rateLimitedHits += 1;
      }
      const errorType = String(json?.error || json?.message || `HTTP_${response.status}`);
      const canRetry = retryCount < maxRetries && shouldRetryStatus(response.status);
      if (!canRetry) {
        return {
          ok: false,
          status: response.status,
          durationMs: performance.now() - requestStart,
          json,
          sessionId,
          traceId,
          retryCount,
          errorType,
          rateLimitedHits,
        };
      }
      const retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after"));
      const delayMs = retryAfterMs ?? 1000 * Math.pow(2, retryCount);
      await sleep(delayMs);
    } catch (error) {
      lastError = error;
      const errorType =
        error instanceof Error && error.name === "AbortError"
          ? `Timeout_${REQUEST_TIMEOUT_MS}ms`
          : error instanceof Error
            ? error.message
            : String(error);
      const canRetry = retryCount < maxRetries;
      if (!canRetry) {
        return {
          ok: false,
          status: 0,
          durationMs: performance.now() - startedAt,
          json: { error: errorType, lastError: String(lastError) },
          sessionId,
          traceId,
          retryCount,
          errorType,
          rateLimitedHits,
        };
      }
      const delayMs = 1000 * Math.pow(2, retryCount);
      await sleep(delayMs);
    }
    retryCount += 1;
  }

  return {
    ok: false,
    status: 0,
    durationMs: performance.now() - startedAt,
    json: { error: "Unknown failure", lastError: String(lastError) },
    sessionId,
    traceId,
    retryCount,
    errorType: lastError instanceof Error ? lastError.message : String(lastError || "Unknown failure"),
    rateLimitedHits,
  };
}
