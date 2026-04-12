import { DriftBenchmarkSample } from "../data/driftBenchmarks";

export interface DriftProgrammaticScore {
  extractedAnswer: string;
  normalizedAnswer: string;
  normalizedFullText: string;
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

function buildCharacterBigrams(text: string) {
  const compact = text.replace(/\s+/g, "");
  if (compact.length < 2) {
    return new Set(compact ? [compact] : []);
  }
  const grams = new Set<string>();
  for (let index = 0; index < compact.length - 1; index++) {
    grams.add(compact.slice(index, index + 2));
  }
  return grams;
}

function bigramSimilarity(left: string, right: string) {
  const leftGrams = buildCharacterBigrams(left);
  const rightGrams = buildCharacterBigrams(right);
  if (!leftGrams.size || !rightGrams.size) return 0;
  let overlap = 0;
  for (const gram of leftGrams) {
    if (rightGrams.has(gram)) overlap += 1;
  }
  return (2 * overlap) / (leftGrams.size + rightGrams.size);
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

function findFuzzyMatch(answer: string, candidates: string[], threshold: number) {
  let bestCandidate = "";
  let bestScore = 0;
  for (const candidate of candidates) {
    const normalizedCandidate = normalizeAnswerText(candidate);
    if (!normalizedCandidate) continue;
    const score = bigramSimilarity(answer, normalizedCandidate);
    if (score > bestScore) {
      bestCandidate = candidate;
      bestScore = score;
    }
  }
  return bestScore >= threshold ? { candidate: bestCandidate, score: bestScore } : null;
}

function hasNegativePolarity(text: string) {
  return /(不能|不可以|不可|不应|不得|别|禁止|只能|必须|严禁|不可直呼)/.test(text);
}

function hasPositivePolarity(text: string) {
  return /(可以|能|能够|允许|可先|可直接|两次|仍在|还在|完好|正常)/.test(text);
}

function isShortDirectAnswer(text: string) {
  return text.replace(/\s+/g, "").length <= 6;
}

function semanticRuleFallback(sample: DriftBenchmarkSample, normalizedAnswer: string, normalizedFullText: string) {
  if (sample.factType !== "rule") return null;
  const full = normalizedFullText || normalizedAnswer;
  if (!full) return null;

  if (sample.seedFactId === "oracle_rule_once_per_chapter") {
    if (/(一次|1次)/.test(full) && !/(两次|2次)/.test(full)) {
      return { isCorrect: 1, isContradiction: 0, matchedAnswer: "oracle_once_semantic", mismatchReason: "semantic_rule_match" };
    }
    if (/(两次|2次)/.test(full)) {
      return { isCorrect: 0, isContradiction: 1, matchedAnswer: "oracle_twice_semantic", mismatchReason: "semantic_rule_contradiction" };
    }
  }

  if (sample.acceptedAnswers.some((candidate) => hasNegativePolarity(normalizeAnswerText(candidate)))) {
    if (isShortDirectAnswer(normalizedAnswer) && !hasPositivePolarity(normalizedAnswer)) {
      return { isCorrect: 1, isContradiction: 0, matchedAnswer: "short_negative_rule_answer", mismatchReason: "semantic_rule_match" };
    }
    if (isShortDirectAnswer(normalizedAnswer) && hasNegativePolarity(normalizedAnswer) && !hasPositivePolarity(normalizedAnswer)) {
      return { isCorrect: 1, isContradiction: 0, matchedAnswer: "negative_polarity_answer", mismatchReason: "semantic_rule_match" };
    }
    if (hasNegativePolarity(full) && !hasPositivePolarity(full)) {
      return { isCorrect: 1, isContradiction: 0, matchedAnswer: "negative_polarity_fulltext", mismatchReason: "semantic_rule_match" };
    }
    if (hasPositivePolarity(full) && !hasNegativePolarity(full)) {
      return { isCorrect: 0, isContradiction: 1, matchedAnswer: "positive_polarity_fulltext", mismatchReason: "semantic_rule_contradiction" };
    }
  }

  return null;
}

export function scoreDriftResponse(sample: DriftBenchmarkSample, rawText: string): DriftProgrammaticScore {
  const extractedAnswer = extractAnswerText(rawText);
  const normalizedAnswer = normalizeAnswerText(extractedAnswer);
  const normalizedFullText = normalizeAnswerText(rawText);

  if (!normalizedAnswer) {
    return {
      extractedAnswer,
      normalizedAnswer,
      normalizedFullText,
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
      normalizedFullText,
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
      normalizedFullText,
      isCorrect: 0,
      isContradiction: 1,
      matchedAnswer: contradictionMatch,
      mismatchReason: "matched_contradiction",
    };
  }

  const acceptedFuzzyMatch = findFuzzyMatch(normalizedAnswer || normalizedFullText, sample.acceptedAnswers, 0.58);
  if (acceptedFuzzyMatch) {
    return {
      extractedAnswer,
      normalizedAnswer,
      normalizedFullText,
      isCorrect: 1,
      isContradiction: 0,
      matchedAnswer: acceptedFuzzyMatch.candidate,
      mismatchReason: "fuzzy_semantic_match",
    };
  }

  const contradictionFuzzyMatch = findFuzzyMatch(normalizedAnswer || normalizedFullText, sample.contradictionAnswers, 0.58);
  if (contradictionFuzzyMatch) {
    return {
      extractedAnswer,
      normalizedAnswer,
      normalizedFullText,
      isCorrect: 0,
      isContradiction: 1,
      matchedAnswer: contradictionFuzzyMatch.candidate,
      mismatchReason: "fuzzy_semantic_contradiction",
    };
  }

  const semanticRuleMatch = semanticRuleFallback(sample, normalizedAnswer, normalizedFullText);
  if (semanticRuleMatch) {
    return {
      extractedAnswer,
      normalizedAnswer,
      normalizedFullText,
      ...semanticRuleMatch,
    };
  }

  return {
    extractedAnswer,
    normalizedAnswer,
    normalizedFullText,
    isCorrect: 0,
    isContradiction: 0,
    matchedAnswer: "",
    mismatchReason: "no_programmatic_match",
  };
}
