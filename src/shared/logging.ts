export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR" | "FATAL";

export interface CommonLogFields {
  timestamp: string;
  level: LogLevel;
  environment: "development" | "staging" | "production";
  traceId: string;
  requestId: string;
  sessionId?: string;
  userId?: string;
  source: "frontend" | "backend";
}

const sensitiveKeyPattern =
  /(password|passwd|secret|token|authorization|api[-_]?key|cookie|set-cookie|jwt|credential)/i;

function redactString(value: string): string {
  if (/^Bearer\s+/i.test(value)) {
    return "[REDACTED]";
  }
  if (/sk-[A-Za-z0-9_\-]{10,}/i.test(value)) {
    return "[REDACTED]";
  }
  if (/AIza[0-9A-Za-z\-_]{20,}/.test(value)) {
    return "[REDACTED]";
  }
  return value;
}

export function redactSensitive<T>(input: T): T {
  if (input === null || input === undefined) {
    return input;
  }
  if (typeof input === "string") {
    return redactString(input) as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => redactSensitive(item)) as T;
  }
  if (typeof input === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (sensitiveKeyPattern.test(key)) {
        output[key] = "[REDACTED]";
      } else {
        output[key] = redactSensitive(value);
      }
    }
    return output as T;
  }
  return input;
}

export function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getEnvironment(): "development" | "staging" | "production" {
  const env = (process.env.NODE_ENV || "development").toLowerCase();
  if (env === "production") return "production";
  if (env === "staging") return "staging";
  return "development";
}

export function createIsoTimestamp() {
  return new Date().toISOString();
}
