import fs from "fs";
import { ensureTestingResultDir, unifiedEventsPath } from "./paths";

export interface UnifiedEvent {
  session_id: string;
  trace_id: string;
  endpoint: string;
  duration_ms: number;
  success: boolean;
  input_tokens: number;
  output_tokens: number;
  error_type: string;
  retry_count: number;
  chapter: number;
  round: number;
  timestamp: string;
}

export function appendUnifiedEvent(event: Omit<UnifiedEvent, "timestamp">) {
  ensureTestingResultDir();
  const payload: UnifiedEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };
  fs.appendFileSync(unifiedEventsPath, `${JSON.stringify(payload)}\n`, "utf8");
}
