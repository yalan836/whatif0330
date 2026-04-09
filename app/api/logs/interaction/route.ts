import fs from "fs";
import path from "path";
import { logsDir } from "@/src/server/utils";
import { createRequestContext, respondError, respondJson } from "@/src/server/logger";
import { createIsoTimestamp, redactSensitive } from "@/src/shared/logging";

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  try {
    const logEntry = await req.json();
    const merged = {
      timestamp: createIsoTimestamp(),
      ...redactSensitive(logEntry),
      ingestion: {
        traceId: ctx.traceId,
        requestId: ctx.requestId,
        sessionId: ctx.sessionId,
        userId: ctx.userId,
      },
    };
    const logLine = `${JSON.stringify(merged)}\n`;
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    fs.appendFileSync(path.join(logsDir, "interaction_logs.jsonl"), logLine);
    return respondJson(ctx, { success: true });
  } catch {
    return respondError(ctx, "Failed to write log", 500);
  }
}
