import { GoogleGenAI } from "@google/genai";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

type ImageRequest = {
  prompt: string;
  seed?: number;
  apiKey?: string;
};

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming AI image request", ctx);
  const envApiKey = process.env.GEMINI_API_KEY;
  let apiKey = envApiKey;
  try {
    const tempBody = (await req.clone().json()) as Partial<ImageRequest>;
    if (tempBody.apiKey && tempBody.apiKey.trim()) {
      apiKey = tempBody.apiKey.trim();
    }
  } catch {}
  if (!apiKey) {
    return respondError(ctx, "Gemini API Key is required", 500);
  }

  try {
    const body = (await req.json()) as ImageRequest;
    const ai = new GoogleGenAI({ apiKey });
    const apiStartedAt = Date.now();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ text: body.prompt }],
      },
      config: {
        seed: body.seed ?? Math.floor(Math.random() * 2147483647),
      },
    });
    logServer("INFO", "external.gemini.success", "Gemini image generation success", ctx, {
      model: "gemini-2.5-flash-image",
      latencyMs: Date.now() - apiStartedAt,
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        return respondJson(ctx, { imageUrl: `data:image/png;base64,${part.inlineData.data}` }, 200, {
          provider: "gemini",
          model: "gemini-2.5-flash-image",
        });
      }
    }

    return respondError(ctx, "Gemini returned no image data", 502);
  } catch (error: any) {
    return respondError(ctx, error?.message || "Failed to generate image", 500, error, {
      provider: "gemini",
      model: "gemini-2.5-flash-image",
    });
  }
}
