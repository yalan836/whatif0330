import { CommonLogFields, LogLevel, createId, createIsoTimestamp, getEnvironment, redactSensitive } from "@/src/shared/logging";

export interface InteractionLog {
  userInput?: string;
  actionType: string;
  modelApi: string;
  modelName?: string;
  isSuccess: boolean;
  errorMessage?: string;
  latencyMs?: number;
}

export interface TestLog {
  batchId: string;
  apiType: "text" | "image" | "video";
  modelName?: string;
  requestCount: number;
  latencies: number[];
  stats: {
    average: number;
    max: number;
    min: number;
    successRate: number;
  };
  details: Array<{
    latency: number;
    statusCode: number | string;
    isSuccess: boolean;
  }>;
}

interface Breadcrumb {
  timestamp: string;
  type: string;
  message: string;
  data?: Record<string, unknown>;
}

interface FrontendLogEntry {
  common: CommonLogFields;
  event: string;
  message: string;
  pageUrl?: string;
  appVersion: string;
  userAgent?: string;
  screen?: string;
  breadcrumbs: Breadcrumb[];
  details?: Record<string, unknown>;
}

const MAX_BREADCRUMBS = 40;
const SESSION_KEY = "whatif_session_id";
const USER_KEY = "whatif_user_id";
const APP_VERSION = "next-migration-1";
const breadcrumbs: Breadcrumb[] = [];

function getSessionId() {
  if (typeof window === "undefined") return undefined;
  const fromStorage = window.localStorage.getItem(SESSION_KEY);
  if (fromStorage) return fromStorage;
  const generated = createId();
  window.localStorage.setItem(SESSION_KEY, generated);
  return generated;
}

function getUserId() {
  if (typeof window === "undefined") return undefined;
  const fromStorage = window.localStorage.getItem(USER_KEY);
  return fromStorage || undefined;
}

function createCommon(level: LogLevel, traceId?: string, requestId?: string): CommonLogFields {
  return {
    timestamp: createIsoTimestamp(),
    level,
    environment: getEnvironment(),
    traceId: traceId || createId(),
    requestId: requestId || createId(),
    sessionId: getSessionId(),
    userId: getUserId(),
    source: "frontend",
  };
}

function addBreadcrumb(type: string, message: string, data?: Record<string, unknown>) {
  breadcrumbs.push({
    timestamp: createIsoTimestamp(),
    type,
    message,
    data: redactSensitive(data || {}),
  });
  if (breadcrumbs.length > MAX_BREADCRUMBS) {
    breadcrumbs.shift();
  }
}

function sendLog(entry: FrontendLogEntry) {
  queueMicrotask(() => {
    try {
      const safeEntry = redactSensitive(entry);
      let payload = "";
      try {
        payload = JSON.stringify(safeEntry);
      } catch {
        payload = JSON.stringify({
          common: safeEntry.common,
          event: safeEntry.event,
          message: safeEntry.message,
        });
      }
      const nav = typeof window !== "undefined" ? window.navigator : undefined;
      if (nav && typeof nav.sendBeacon === "function") {
        try {
          const blob = new Blob([payload], { type: "application/json" });
          nav.sendBeacon("/api/logs/interaction", blob);
        } catch {}
      }
    } catch {}
  });
}

function emit(
  level: LogLevel,
  event: string,
  message: string,
  details?: Record<string, unknown>,
  traceId?: string,
  requestId?: string
) {
  const entry: FrontendLogEntry = {
    common: createCommon(level, traceId, requestId),
    event,
    message,
    pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
    appVersion: APP_VERSION,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    screen: typeof window !== "undefined" ? `${window.screen.width}x${window.screen.height}` : undefined,
    breadcrumbs: [...breadcrumbs],
    details: redactSensitive(details || {}),
  };
  sendLog(entry);
}

export const Logger = {
  breadcrumb: addBreadcrumb,
  info: (event: string, message: string, details?: Record<string, unknown>, traceId?: string, requestId?: string) => {
    emit("INFO", event, message, details, traceId, requestId);
  },
  warn: (event: string, message: string, details?: Record<string, unknown>, traceId?: string, requestId?: string) => {
    emit("WARN", event, message, details, traceId, requestId);
  },
  error: (event: string, message: string, details?: Record<string, unknown>, traceId?: string, requestId?: string) => {
    emit("ERROR", event, message, details, traceId, requestId);
  },
  logInteraction: (log: InteractionLog) => {
    addBreadcrumb("interaction", log.actionType, {
      modelApi: log.modelApi,
      modelName: log.modelName,
      isSuccess: log.isSuccess,
    });
    emit(
      log.isSuccess ? "INFO" : "WARN",
      "interaction.log",
      log.actionType,
      { ...log }
    );
  },
  logTest: (log: TestLog) => {
    addBreadcrumb("test", log.apiType, {
      requestCount: log.requestCount,
      modelName: log.modelName,
    });
    emit("INFO", "test.log", `API test ${log.apiType}`, { ...log });
    queueMicrotask(() => {
      try {
        const nav = typeof window !== "undefined" ? window.navigator : undefined;
        if (!nav || typeof nav.sendBeacon !== "function") return;
        const payload = JSON.stringify(redactSensitive(log));
        const blob = new Blob([payload], { type: "application/json" });
        nav.sendBeacon("/api/logs/test", blob);
      } catch {}
    });
  },
};
