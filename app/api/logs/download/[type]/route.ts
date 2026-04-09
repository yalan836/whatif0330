import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { logsDir } from "@/src/server/utils";
import { createRequestContext, logServer } from "@/src/server/logger";

export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }) {
  const ctx = createRequestContext(request);
  const resolvedParams = await params;
  const fileName = resolvedParams.type === "test" ? "test_logs.jsonl" : "interaction_logs.jsonl";
  const filePath = path.join(logsDir, fileName);

  if (!fs.existsSync(filePath)) {
    logServer("WARN", "log.download.missing", "Log file not found", ctx, { fileName });
    const notFound = NextResponse.json({ error: "Log file not found" }, { status: 404 });
    notFound.headers.set("x-request-id", ctx.requestId);
    notFound.headers.set("x-trace-id", ctx.traceId);
    return notFound;
  }

  const data = fs.readFileSync(filePath);
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const downloadName = resolvedParams.type === "test" ? `test_logs_${timestamp}.jsonl` : `interaction_logs_${timestamp}.jsonl`;

  const response = new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": "application/jsonl",
      "Content-Disposition": `attachment; filename="${downloadName}"`,
    },
  });
  response.headers.set("x-request-id", ctx.requestId);
  response.headers.set("x-trace-id", ctx.traceId);
  logServer("INFO", "log.download.success", "Log file downloaded", ctx, { fileName });
  return response;
}
