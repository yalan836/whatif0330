import { GoogleGenAI } from "@google/genai";
import { Message } from "@/src/types";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

type ExperimentGroup = "baseline_a" | "baseline_b" | "baseline_c" | "proposed";
type TextProvider = "gemini" | "deepseek";

type TextRequest = {
  provider?: TextProvider;
  model?: string;
  apiKey?: string;
  embeddingApiKey?: string;
  embeddingModel?: string;
  embeddingBaseUrl?: string;
  messages: Message[];
  systemInstruction: string;
  contextLimit: number;
  ragLimit: number;
  experimentGroup?: ExperimentGroup;
  retrievalScoring?: {
    relevanceWeight?: number;
    recencyWeight?: number;
    roleFactorWeight?: number;
    roleWeights?: Partial<Record<Message["role"], number>>;
  };
};

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function computeImportanceScore(
  message: Message,
  lastUserMessage: Message | undefined,
  totalMessages: number,
  index: number,
  scoring?: TextRequest["retrievalScoring"]
) {
  if (!lastUserMessage) return 0;
  const messageTokens = new Set(tokenize(message.content));
  const userTokens = tokenize(lastUserMessage.content);
  const overlap = userTokens.filter((token) => messageTokens.has(token)).length;
  const relevance = userTokens.length > 0 ? overlap / userTokens.length : 0;
  const recency = totalMessages > 1 ? index / (totalMessages - 1) : 1;
  const relevanceWeight = Number.isFinite(scoring?.relevanceWeight) ? Number(scoring?.relevanceWeight) : 0.6;
  const recencyWeight = Number.isFinite(scoring?.recencyWeight) ? Number(scoring?.recencyWeight) : 0.25;
  const roleFactorWeight = Number.isFinite(scoring?.roleFactorWeight) ? Number(scoring?.roleFactorWeight) : 0.15;
  const roleWeights = scoring?.roleWeights || {};
  const roleWeight =
    typeof roleWeights[message.role] === "number"
      ? Number(roleWeights[message.role])
      : message.role === "assistant"
        ? 0.55
        : message.role === "user"
          ? 0.7
          : 0.25;
  return relevance * relevanceWeight + recency * recencyWeight + roleWeight * roleFactorWeight;
}

function normalizeEmbeddingText(input: string) {
  return input.replace(/\s+/g, " ").trim().slice(0, 1200);
}

function extractEmbeddingValues(item: any) {
  const vector = Array.isArray(item?.embedding)
    ? item.embedding
    : Array.isArray(item?.values)
      ? item.values
      : Array.isArray(item?.vector)
        ? item.vector
        : Array.isArray(item)
          ? item
          : [];
  if (!Array.isArray(vector)) return [];
  return vector.map((value: unknown) => Number(value)).filter((value: number) => Number.isFinite(value));
}

function computeCosineSimilarity(left: number[], right: number[]) {
  if (left.length === 0 || right.length === 0 || left.length !== right.length) return -1;
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let i = 0; i < left.length; i++) {
    dot += left[i] * right[i];
    leftNorm += left[i] * left[i];
    rightNorm += right[i] * right[i];
  }
  if (leftNorm === 0 || rightNorm === 0) return -1;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

async function embedTexts(texts: string[], apiKey: string, model: string, baseUrl: string) {
  const batchSize = 10;
  const vectors: number[][] = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batchTexts = texts.slice(i, i + batchSize);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        input: batchTexts,
        encoding_format: "float",
      }),
    });
    clearTimeout(timeoutId);
    const data = await response.json();
    if (!response.ok || data?.error) {
      throw new Error(data?.error?.message || data?.message || `Embedding HTTP ${response.status}`);
    }
    const rawEmbeddings = Array.isArray(data?.data) ? data.data : [];
    vectors.push(...rawEmbeddings.map((item: unknown) => extractEmbeddingValues(item)));
  }
  if (vectors.length !== texts.length || vectors.some((vector) => vector.length === 0)) {
    throw new Error("Failed to generate embeddings for baseline_c retrieval");
  }
  return vectors;
}

async function selectEmbeddingRelevantMessages(
  candidateHistorical: Message[],
  lastUserMessage: Message,
  ragLimit: number,
  embeddingApiKey: string,
  embeddingModel: string,
  embeddingBaseUrl: string
) {
  const embeddingInputs = [
    normalizeEmbeddingText(lastUserMessage.content),
    ...candidateHistorical.map((message) => normalizeEmbeddingText(message.content)),
  ];
  const [queryVector, ...messageVectors] = await embedTexts(embeddingInputs, embeddingApiKey, embeddingModel, embeddingBaseUrl);
  return candidateHistorical
    .map((message, index) => ({
      message,
      score: computeCosineSimilarity(queryVector, messageVectors[index] || []),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, ragLimit)
    .sort((a, b) => a.message.timestamp - b.message.timestamp)
    .map((item) => item.message);
}

async function buildMessagesByExperiment(body: TextRequest) {
  const experimentGroup: ExperimentGroup = body.experimentGroup || "proposed";
  const safeContextLimit = Math.max(1, body.contextLimit || 1);
  const safeRagLimit = Math.max(0, body.ragLimit || 0);
  const totalMessages = body.messages.length;
  const lastUserMessage = body.messages.filter((m) => m.role === "user").pop();
  const recentMessages = body.messages.slice(-safeContextLimit);
  if (experimentGroup === "baseline_a") {
    return {
      experimentGroup,
      combinedMessages: [...recentMessages],
      retrievalMetadata: {
        strategy: "naive_sliding_window",
        relevantCount: 0,
        recentCount: recentMessages.length,
      },
    };
  }

  const candidateHistorical = body.messages.slice(0, Math.max(0, totalMessages - safeContextLimit));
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

  if (experimentGroup === "baseline_c") {
    const embeddingApiKey = body.embeddingApiKey?.trim() || process.env.DASHSCOPE_API_KEY || "";
    const embeddingModel = body.embeddingModel?.trim() || "text-embedding-v4";
    const embeddingBaseUrl = body.embeddingBaseUrl?.trim() || "https://dashscope.aliyuncs.com/compatible-mode/v1";
    if (!embeddingApiKey) {
      throw new Error("DASHSCOPE_API_KEY is required for baseline_c embedding retrieval");
    }
    const relevantMessages = await selectEmbeddingRelevantMessages(
      candidateHistorical,
      lastUserMessage,
      safeRagLimit,
      embeddingApiKey,
      embeddingModel,
      embeddingBaseUrl
    );
    return {
      experimentGroup,
      combinedMessages: [...relevantMessages, ...recentMessages],
      retrievalMetadata: {
        strategy: "embedding_semantic",
        embeddingModel,
        relevantCount: relevantMessages.length,
        recentCount: recentMessages.length,
      },
    };
  }

  const scored = candidateHistorical
    .map((message, index) => ({
      message,
      score: computeImportanceScore(message, lastUserMessage, candidateHistorical.length, index, body.retrievalScoring),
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
    const { experimentGroup, combinedMessages, retrievalMetadata } = await buildMessagesByExperiment(body);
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
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);
      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: body.model || "deepseek-chat",
          messages: deepseekMessages,
          temperature: 0.7,
          stream: false,
          response_format: { type: "json_object" },
        }),
      });
      clearTimeout(timeoutId);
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
    const response = await withTimeout(ai.models.generateContent({
      model: body.model || "gemini-3-flash-preview",
      contents: contents as any,
      config: {
        systemInstruction: body.systemInstruction,
        responseMimeType: "application/json",
      },
    }), 45000, "Gemini text generation timed out after 45s");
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
    const isTimeout = error?.name === "AbortError" || String(error?.message || "").toLowerCase().includes("timed out");
    if (isTimeout) {
      return respondError(ctx, error?.message || "Upstream model timeout", 504, error, {
        provider,
      });
    }
    return respondError(ctx, error?.message || "Failed to call Gemini", 500, error, {
      provider,
    });
  }
}
