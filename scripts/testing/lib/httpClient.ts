export type TextExperimentGroup = "baseline_a" | "baseline_b" | "proposed";

export interface TextCallPayload {
  provider?: "gemini" | "deepseek";
  model?: string;
  apiKey?: string;
  messages: Array<{ id: string; role: "user" | "assistant" | "system"; content: string; timestamp: number }>;
  systemInstruction: string;
  contextLimit: number;
  ragLimit: number;
  experimentGroup?: TextExperimentGroup;
}

export interface TextCallResult {
  ok: boolean;
  status: number;
  durationMs: number;
  json: any;
  sessionId: string;
  traceId: string;
  retryCount: number;
}

export function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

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
  const startedAt = Date.now();

  while (retryCount <= maxRetries) {
    const requestStart = Date.now();
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
          "x-trace-id": traceId,
          "x-request-id": createId("req"),
        },
        body: JSON.stringify(payload),
      });
      let json: any = {};
      try {
        json = await response.json();
      } catch {
        json = {};
      }
      if (response.ok || retryCount === maxRetries) {
        return {
          ok: response.ok,
          status: response.status,
          durationMs: Date.now() - requestStart,
          json,
          sessionId,
          traceId,
          retryCount,
        };
      }
    } catch (error) {
      lastError = error;
      if (retryCount === maxRetries) {
        return {
          ok: false,
          status: 0,
          durationMs: Date.now() - startedAt,
          json: { error: error instanceof Error ? error.message : String(error), lastError: String(lastError) },
          sessionId,
          traceId,
          retryCount,
        };
      }
    }
    retryCount += 1;
  }

  return {
    ok: false,
    status: 0,
    durationMs: Date.now() - startedAt,
    json: { error: "Unknown failure", lastError: String(lastError) },
    sessionId,
    traceId,
    retryCount,
  };
}
