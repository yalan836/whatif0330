import { fetchWithRetry, parseResponseBody } from "@/src/server/utils";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming Doubao proxy POST request", ctx);
  try {
    const { baseUrl, apiKey, body } = await req.json();
    if (!baseUrl || !apiKey || !body) {
      return respondError(ctx, "Missing required fields", 400);
    }
    const upstreamStartedAt = Date.now();
    logServer("INFO", "external.request", "Calling external API", ctx, {
      upstreamUrl: baseUrl,
      method: "POST",
    });
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 50000);
    const response = await fetchWithRetry(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const data = await parseResponseBody(response);
    const latencyMs = Date.now() - upstreamStartedAt;
    if (response.ok) {
      logServer("INFO", "external.response", "External API call success", ctx, {
        upstreamUrl: baseUrl,
        method: "POST",
        statusCode: response.status,
        latencyMs,
      });
    } else {
      logServer("WARN", "external.response", "External API call failed", ctx, {
        upstreamUrl: baseUrl,
        method: "POST",
        statusCode: response.status,
        latencyMs,
        responseData: data,
      });
    }
    return respondJson(ctx, data, response.status, {
      upstreamUrl: baseUrl,
      upstreamStatusCode: response.status,
      upstreamLatencyMs: latencyMs,
    });
  } catch (error: any) {
    if (error.name === "AbortError") {
      return respondError(ctx, "Upstream service timeout", 504, error);
    }
    return respondError(ctx, error?.message || "Internal Server Error", 500, error);
  }
}

export async function GET(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming Doubao proxy GET request", ctx);
  const { searchParams } = new URL(req.url);
  const baseUrl = searchParams.get("baseUrl");
  const apiKey = searchParams.get("apiKey");

  if (!baseUrl || !apiKey) {
    return respondError(ctx, "Missing required fields", 400);
  }

  try {
    const upstreamStartedAt = Date.now();
    logServer("INFO", "external.request", "Calling external API", ctx, {
      upstreamUrl: baseUrl,
      method: "GET",
    });
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 50000);
    const response = await fetchWithRetry(baseUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const data = await parseResponseBody(response);
    const latencyMs = Date.now() - upstreamStartedAt;
    if (response.ok) {
      logServer("INFO", "external.response", "External API call success", ctx, {
        upstreamUrl: baseUrl,
        method: "GET",
        statusCode: response.status,
        latencyMs,
      });
    } else {
      logServer("WARN", "external.response", "External API call failed", ctx, {
        upstreamUrl: baseUrl,
        method: "GET",
        statusCode: response.status,
        latencyMs,
        responseData: data,
      });
    }
    return respondJson(ctx, data, response.status, {
      upstreamUrl: baseUrl,
      upstreamStatusCode: response.status,
      upstreamLatencyMs: latencyMs,
    });
  } catch (error: any) {
    if (error.name === "AbortError") {
      return respondError(ctx, "Upstream service timeout", 504, error);
    }
    return respondError(ctx, error?.message || "Internal Server Error", 500, error);
  }
}
