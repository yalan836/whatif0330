# Drift Benchmark: Explaining High Scores of Embedding Retrieval

This note is intended as thesis-ready analysis material for the result pattern where the paper-display `Proposed` group achieves high Rule and State accuracy in the drift benchmark.

## 1. What The Implementation Actually Does

The paper-display `Proposed` group corresponds to code group `baseline_c`. Its retrieval logic is implemented in `app/api/ai/text/route.ts` as a generic embedding pipeline: encode the final user query and each historical message, compute cosine similarity, rank candidates by similarity, and append the top-k retrieved messages before the recent context window. The implementation does not add metadata tags, does not split messages into fact-level chunks, and does not include a dedicated classifier for rule polarity or discrete state values.

Therefore, the observed Rule and State scores should not be described as evidence that generic dense retrieval has inherently solved negation-sensitive or fine-grained state discrimination. The code path is much simpler than that interpretation would imply.

## 2. Why High Scores Can Still Appear In This Benchmark

The more defensible explanation is that the benchmark favors successful re-anchoring to a unique seed turn. In `scripts/testing/data/driftBenchmarks.ts`, the target rule or state is inserted into the first-round assistant response as an explicit sentence inside a full-turn JSON narrative. The later distractor rounds are intentionally written to avoid revisiting the original fact. As a result, the history usually contains one dominant message about the target entity, not multiple near-neighbor candidates with opposite polarity.

The final query also directly names the same entity and scenario anchor used in the seed round, such as the iron gate, the oracle, the ink jar, the north window bar, or the royal order. Under this setup, embedding retrieval is not being asked to reliably separate minimal semantic oppositions like "locked" versus "unlocked" among otherwise similar contexts. It is more often being asked to retrieve the only earlier message that still talks about that entity at all.

Another important factor is the retrieval unit. The system retrieves whole historical messages rather than isolated facts. Once the seed assistant turn is retrieved, the downstream text model receives an explicit narrative sentence that already states the rule or state in natural language. Many correct answers are then produced by paraphrasing that recovered sentence rather than by inferring the fact from abstract vector geometry alone.

## 3. What The Score Actually Measures

The reported score is also not a pure exact-match metric. The benchmark first performs programmatic matching against accepted and contradiction answer sets, then allows an independent `qwen-plus` judge to apply semantic correction. In the current `baseline_c` drift results, Rule correctness is 24/24 and all of those positives come from `judge_semantic_override`; State results are 19/24 correct, 4/24 contradiction, and 1/24 ambiguous, again dominated by semantic override rather than strict lexical hit.

This matters because the result supports a narrower claim: once the seed turn is retrieved, the generation model often preserves the original fact semantically, even when it does not repeat the exact canonical answer string. It does not support the stronger claim that embeddings alone robustly encode the polarity of rules or the exact values of discrete states.

## 4. Recommended Thesis Interpretation

A careful thesis interpretation would be:

The high Rule and State scores of the paper-display `Proposed` group arise under a benchmark where the target fact is anchored in a unique first-round message, later distractors avoid mentioning that fact again, and the final query directly reuses the target entity. Under these conditions, generic embedding retrieval can serve as an effective seed-turn recall mechanism. However, this should not be overgeneralized as evidence that dense retrieval reliably distinguishes negated rules or finely opposed discrete states in the general case.

The discussion chapter should explicitly acknowledge possible dataset bias. A stricter follow-up benchmark should introduce same-entity opposite-polarity distractors, repeated state updates for the same object, paraphrased negation, and fact-level chunking or metadata ablations. Only after such controls would it be reasonable to argue that semantic retrieval itself contributes robust discrimination of rule and state polarity.
