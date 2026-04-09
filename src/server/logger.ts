import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { CommonLogFields, LogLevel, createId, createIsoTimestamp, getEnvironment, redactSensitive } from "@/src/shared/logging";
import { ensureDir, logsDir } from "@/src/server/utils";

interface ServerRequestContext {
  requestId: string;
  traceId: string;
  sessionId?: string;
  userId?: string;
  method: string;
  path: string;
  userAgent: string;
  ipMasked: string;
  startedAt: number;
}

interface ServerLogPayload {
  common: CommonLogFields;
  event: string;
  message: string;
  method?: string;
  path?: string;
  statusCode?: number;
  latencyMs?: number;
  userAgent?: string;
  ipMasked?: string;
  details?: Record<string, unknown>;
  error?: {
    name?: string;
    message?: string;
    stack?: string;
  };
}

function maskIp(ip: string) {
  if (!ip) return "unknown";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
    }
  }
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return `${parts.slice(0, 3).join(":")}:xxxx`;
  }
  return "unknown";
}

function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  return realIp || "unknown";
}

function writeServerLog(payload: ServerLogPayload) {
  ensureDir(logsDir);
  const line = `${JSON.stringify(redactSensitive(payload))}\n`;
  fs.appendFileSync(path.join(logsDir, "app_logs.jsonl"), line);
}

export function createRequestContext(request: Request): ServerRequestContext {
  const requestId = request.headers.get("x-request-id") || createId();
  const traceId = request.headers.get("x-trace-id") || createId();
  const sessionId = request.headers.get("x-session-id") || undefined;
  const userId = request.headers.get("x-user-id") || undefined;
  return {
    requestId,
    traceId,
    sessionId,
    userId,
    method: request.method,
    path: new URL(request.url).pathname,
    userAgent: request.headers.get("user-agent") || "unknown",
    ipMasked: maskIp(getClientIp(request)),
    startedAt: Date.now(),
  };
}

export function logServer(
  level: LogLevel,
  event: string,
  message: string,
  ctx: ServerRequestContext,
  details?: Record<string, unknown>,
  error?: unknown
) {
  const payload: ServerLogPayload = {
    common: {
      timestamp: createIsoTimestamp(),
      level,
      environment: getEnvironment(),
      traceId: ctx.traceId,
      requestId: ctx.requestId,
      sessionId: ctx.sessionId,
      userId: ctx.userId,
      source: "backend",
    },
    event,
    message,
    method: ctx.method,
    path: ctx.path,
    userAgent: ctx.userAgent,
    ipMasked: ctx.ipMasked,
    details,
  };

  if (error instanceof Error) {
    payload.error = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  } else if (error) {
    payload.error = {
      message: typeof error === "string" ? error : JSON.stringify(error),
    };
  }

  writeServerLog(payload);
}

export function respondJson(
  ctx: ServerRequestContext,
  body: unknown,
  status = 200,
  details?: Record<string, unknown>
) {
  const latencyMs = Date.now() - ctx.startedAt;
  logServer("INFO", "http.response", "HTTP request completed", ctx, {
    statusCode: status,
    latencyMs,
    ...(details || {}),
  });
  const response = NextResponse.json(body, { status });
  response.headers.set("x-request-id", ctx.requestId);
  response.headers.set("x-trace-id", ctx.traceId);
  return response;
}

export function respondError(
  ctx: ServerRequestContext,
  message: string,
  status = 500,
  error?: unknown,
  details?: Record<string, unknown>
) {
  const latencyMs = Date.now() - ctx.startedAt;
  logServer("ERROR", "http.error", message, ctx, {
    statusCode: status,
    latencyMs,
    ...(details || {}),
  }, error);
  const response = NextResponse.json({ error: message, requestId: ctx.requestId, traceId: ctx.traceId }, { status });
  response.headers.set("x-request-id", ctx.requestId);
  response.headers.set("x-trace-id", ctx.traceId);
  return response;
}

export function logDbOperation(
  ctx: ServerRequestContext,
  operation: string,
  latencyMs: number,
  details?: Record<string, unknown>,
  error?: unknown
) {
  if (error) {
    logServer("ERROR", "db.query", "Database operation failed", ctx, {
      operation,
      latencyMs,
      ...(details || {}),
    }, error);
    return;
  }
  const level: LogLevel = latencyMs >= 1000 ? "WARN" : "INFO";
  logServer(level, "db.query", "Database operation completed", ctx, {
    operation,
    latencyMs,
    ...(details || {}),
  });
}

export function logCacheOperation(
  ctx: ServerRequestContext,
  operation: string,
  latencyMs: number,
  details?: Record<string, unknown>,
  error?: unknown
) {
  if (error) {
    logServer("ERROR", "cache.op", "Cache operation failed", ctx, {
      operation,
      latencyMs,
      ...(details || {}),
    }, error);
    return;
  }
  const level: LogLevel = latencyMs >= 500 ? "WARN" : "INFO";
  logServer(level, "cache.op", "Cache operation completed", ctx, {
    operation,
    latencyMs,
    ...(details || {}),
  });
}

export type { ServerRequestContext };
