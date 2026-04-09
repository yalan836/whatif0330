import { GoogleGenAI } from "@google/genai";
import { Message } from "@/src/types";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

type ExperimentGroup = "baseline_a" | "baseline_b" | "proposed";
type TextProvider = "gemini" | "deepseek";

type TextRequest = {
  provider?: TextProvider;
  model?: string;
  apiKey?: string;
  messages: Message[];
  systemInstruction: string;
  contextLimit: number;
  ragLimit: number;
  experimentGroup?: ExperimentGroup;
};

function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function computeImportanceScore(message: Message, lastUserMessage: Message | undefined, totalMessages: number, index: number) {
  if (!lastUserMessage) return 0;
  const messageTokens = new Set(tokenize(message.content));
  const userTokens = tokenize(lastUserMessage.content);
  const overlap = userTokens.filter((token) => messageTokens.has(token)).length;
  const relevance = userTokens.length > 0 ? overlap / userTokens.length : 0;
  const recency = totalMessages > 1 ? index / (totalMessages - 1) : 1;
  const roleWeight = message.role === "assistant" ? 0.55 : message.role === "user" ? 0.7 : 0.25;
  return relevance * 0.6 + recency * 0.25 + roleWeight * 0.15;
}

function buildMessagesByExperiment(body: TextRequest) {
  const experimentGroup: ExperimentGroup = body.experimentGroup || "baseline_b";
  const safeContextLimit = Math.max(1, body.contextLimit || 1);
  const safeRagLimit = Math.max(0, body.ragLimit || 0);
  const totalMessages = body.messages.length;
  const lastUserMessage = body.messages.filter((m) => m.role === "user").pop();
  if (experimentGroup === "baseline_a") {
    return {
      experimentGroup,
      combinedMessages: [...body.messages],
      retrievalMetadata: {
        strategy: "full_history",
        relevantCount: 0,
        recentCount: totalMessages,
      },
    };
  }

  const recentMessages = body.messages.slice(-safeContextLimit);
  let candidateHistorical = body.messages.slice(0, Math.max(0, totalMessages - safeContextLimit));
  if (!lastUserMessage || candidateHistorical.length === 0) {
    return {
      experimentGroup,
      combinedMessages: [...recentMessages],
      retrievalMetadata: {
        strategy: experimentGroup,
        relevantCount: 0,
        recentCount: recentMessages.length,
      },
    };
  }

  if (experimentGroup === "baseline_b") {
    const keywords = tokenize(lastUserMessage.content).filter((w) => w.length > 3);
    const relevantMessages = candidateHistorical
      .filter((m) => keywords.some((k) => m.content.toLowerCase().includes(k)))
      .slice(0, safeRagLimit);
    return {
      experimentGroup,
      combinedMessages: [...relevantMessages, ...recentMessages],
      retrievalMetadata: {
        strategy: "recency_relevance",
        relevantCount: relevantMessages.length,
        recentCount: recentMessages.length,
      },
    };
  }

  const scored = candidateHistorical
    .map((message, index) => ({
      message,
      score: computeImportanceScore(message, lastUserMessage, candidateHistorical.length, index),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, safeRagLimit)
    .sort((a, b) => a.message.timestamp - b.message.timestamp)
    .map((item) => item.message);

  return {
    experimentGroup,
    combinedMessages: [...scored, ...recentMessages],
    retrievalMetadata: {
      strategy: "recency_relevance_importance",
      relevantCount: scored.length,
      recentCount: recentMessages.length,
    },
  };
}

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming AI text request", ctx);

  let provider: TextProvider = "gemini";
  let requestBody: TextRequest | null = null;
  let apiKey = "";
  try {
    const tempBody = (await req.clone().json()) as TextRequest;
    requestBody = tempBody;
    provider = tempBody.provider === "deepseek" ? "deepseek" : "gemini";
    const envApiKey = provider === "deepseek" ? process.env.DEEPSEEK_API_KEY : process.env.GEMINI_API_KEY;
    apiKey = tempBody.apiKey?.trim() || envApiKey || "";
  } catch {}
  if (!apiKey) {
    return respondError(ctx, provider === "deepseek" ? "DeepSeek API Key is required" : "Gemini API Key is required", 500);
  }

  try {
    const body = requestBody || ((await req.json()) as TextRequest);
    const { experimentGroup, combinedMessages, retrievalMetadata } = buildMessagesByExperiment(body);
    const selectedProvider: TextProvider = body.provider === "deepseek" ? "deepseek" : provider;
    const apiStartedAt = Date.now();
    if (selectedProvider === "deepseek") {
      const deepseekMessages = [
        { role: "system", content: body.systemInstruction },
        ...combinedMessages.map((m) => ({
          role: m.role === "assistant" || m.role === "system" || m.role === "user" ? m.role : "user",
          content: m.content,
        })),
      ];
      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: body.model || "deepseek-chat",
          messages: deepseekMessages,
          temperature: 0.7,
          stream: false,
          response_format: { type: "json_object" },
        }),
      });
      const data = await response.json();
      if (!response.ok || data?.error) {
        throw new Error(data?.error?.message || data?.message || `HTTP ${response.status}`);
      }
      const usage = data?.usage || {};
      const text = data?.choices?.[0]?.message?.content || "AI failed to respond.";
      logServer("INFO", "external.deepseek.success", "DeepSeek text generation success", ctx, {
        model: body.model || "deepseek-chat",
        latencyMs: Date.now() - apiStartedAt,
        experimentGroup,
        selectedMessages: combinedMessages.length,
        retrievalMetadata,
      });
      return respondJson(ctx, {
        text,
        experimentGroup,
        selectedMessages: combinedMessages.length,
        inputTokens: usage.prompt_tokens || 0,
        outputTokens: usage.completion_tokens || 0,
      }, 200, {
        provider: "deepseek",
        model: body.model || "deepseek-chat",
        experimentGroup,
        selectedMessages: combinedMessages.length,
        inputTokens: usage.prompt_tokens || 0,
        outputTokens: usage.completion_tokens || 0,
        retrievalMetadata,
      });
    }

    let contents = combinedMessages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    if (contents.length === 0) {
      contents = [{ role: "user", parts: [{ text: "Hello" }] }];
    }
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: body.model || "gemini-3-flash-preview",
      contents: contents as any,
      config: {
        systemInstruction: body.systemInstruction,
        responseMimeType: "application/json",
      },
    });
    logServer("INFO", "external.gemini.success", "Gemini text generation success", ctx, {
      model: body.model || "gemini-3-flash-preview",
      latencyMs: Date.now() - apiStartedAt,
      experimentGroup,
      selectedMessages: combinedMessages.length,
      retrievalMetadata,
    });
    const usage = (response as any)?.usageMetadata || {};
    return respondJson(ctx, {
      text: response.text || "AI failed to respond.",
      experimentGroup,
      selectedMessages: combinedMessages.length,
      inputTokens: usage.promptTokenCount || 0,
      outputTokens: usage.candidatesTokenCount || 0,
    }, 200, {
      provider: "gemini",
      model: body.model || "gemini-3-flash-preview",
      experimentGroup,
      selectedMessages: combinedMessages.length,
      inputTokens: usage.promptTokenCount || 0,
      outputTokens: usage.candidatesTokenCount || 0,
      retrievalMetadata,
    });
  } catch (error: any) {
    return respondError(ctx, error?.message || "Failed to call Gemini", 500, error, {
      provider,
    });
  }
}
