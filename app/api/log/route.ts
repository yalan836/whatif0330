import { createRequestContext, logServer, respondJson } from "@/src/server/logger";
import { LogLevel, redactSensitive } from "@/src/shared/logging";

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  try {
    const { level, event, message, details } = await req.json();
    if (message) {
      const safeLevel = (typeof level === "string" ? level.toUpperCase() : "INFO") as LogLevel;
      const resolvedLevel: LogLevel = ["DEBUG", "INFO", "WARN", "ERROR", "FATAL"].includes(safeLevel) ? safeLevel : "INFO";
      logServer(
        resolvedLevel,
        typeof event === "string" && event.trim() ? event : "server.console",
        String(message),
        ctx,
        details && typeof details === "object" ? redactSensitive(details) : undefined
      );
    }
    return respondJson(ctx, { success: true });
  } catch {
    return respondJson(ctx, { success: true });
  }
}
