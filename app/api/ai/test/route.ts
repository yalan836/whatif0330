import { GoogleGenAI } from "@google/genai";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

type TestRequest = {
  model?: string;
  apiKey?: string;
};

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming AI test request", ctx);
  const envApiKey = process.env.GEMINI_API_KEY;
  let apiKey = envApiKey;
  try {
    const tempBody = (await req.clone().json()) as Partial<TestRequest>;
    if (tempBody.apiKey && tempBody.apiKey.trim()) {
      apiKey = tempBody.apiKey.trim();
    }
  } catch {}
  if (!apiKey) {
    return respondError(ctx, "Gemini API Key is required", 500);
  }

  try {
    const body = (await req.json()) as TestRequest;
    const ai = new GoogleGenAI({ apiKey });
    const apiStartedAt = Date.now();
    await ai.models.generateContent({
      model: body.model || "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: "hi" }] }],
    });
    logServer("INFO", "external.gemini.success", "Gemini connectivity test success", ctx, {
      model: body.model || "gemini-3-flash-preview",
      latencyMs: Date.now() - apiStartedAt,
    });
    return respondJson(ctx, { success: true, message: "Connection successful" });
  } catch (error: any) {
    return respondError(ctx, error?.message || "Connection test failed", 500, error, {
      provider: "gemini",
    });
  }
}
