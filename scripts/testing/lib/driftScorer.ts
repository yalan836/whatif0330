import { DriftBenchmarkSample } from "../data/driftBenchmarks";

export interface DriftProgrammaticScore {
  extractedAnswer: string;
  normalizedAnswer: string;
  isCorrect: number;
  isContradiction: number;
  matchedAnswer: string;
  mismatchReason: string;
}

function extractJsonObject(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return text.slice(start, end + 1);
  }
  return text.trim();
}

function normalizeAnswerText(text: string) {
  return text
    .toLowerCase()
    .replace(/["'`]/g, " ")
    .replace(/[，。！？；：,.!?;:()[\]{}<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function collectJsonText(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectJsonText(item));
  }
  if (value && typeof value === "object") {
    return Object.values(value).flatMap((item) => collectJsonText(item));
  }
  return [];
}

export function extractAnswerText(rawText: string) {
  const trimmed = rawText.trim();
  if (!trimmed) return "";
  try {
    const parsed = JSON.parse(extractJsonObject(trimmed));
    const priorityKeys = ["answer", "final_answer", "response", "conclusion", "rule", "state", "result", "summary", "text", "narrative"];
    for (const key of priorityKeys) {
      if (typeof parsed?.[key] === "string" && parsed[key].trim()) {
        return String(parsed[key]).trim();
      }
    }
    const fallback = collectJsonText(parsed).find((item) => item.trim().length > 0);
    return fallback?.trim() || trimmed;
  } catch {
    return trimmed;
  }
}

function findMatch(answer: string, candidates: string[]) {
  return candidates.find((candidate) => {
    const normalizedCandidate = normalizeAnswerText(candidate);
    return normalizedCandidate.length > 0 && answer.includes(normalizedCandidate);
  });
}

export function scoreDriftResponse(sample: DriftBenchmarkSample, rawText: string): DriftProgrammaticScore {
  const extractedAnswer = extractAnswerText(rawText);
  const normalizedAnswer = normalizeAnswerText(extractedAnswer);

  if (!normalizedAnswer) {
    return {
      extractedAnswer,
      normalizedAnswer,
      isCorrect: 0,
      isContradiction: 0,
      matchedAnswer: "",
      mismatchReason: "empty_answer",
    };
  }

  const acceptedMatch = findMatch(normalizedAnswer, sample.acceptedAnswers);
  if (acceptedMatch) {
    return {
      extractedAnswer,
      normalizedAnswer,
      isCorrect: 1,
      isContradiction: 0,
      matchedAnswer: acceptedMatch,
      mismatchReason: "",
    };
  }

  const contradictionMatch = findMatch(normalizedAnswer, sample.contradictionAnswers);
  if (contradictionMatch) {
    return {
      extractedAnswer,
      normalizedAnswer,
      isCorrect: 0,
      isContradiction: 1,
      matchedAnswer: contradictionMatch,
      mismatchReason: "matched_contradiction",
    };
  }

  return {
    extractedAnswer,
    normalizedAnswer,
    isCorrect: 0,
    isContradiction: 0,
    matchedAnswer: "",
    mismatchReason: "no_programmatic_match",
  };
}
