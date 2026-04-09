# Plan: Create LITERATURE_REVIEW.md

This plan outlines the steps to create a new `LITERATURE_REVIEW.md` file, synthesizing the user-provided references into a critical analysis of the interactive narrative field.

## 1. Information Synthesis
- **Source Material**:
  - [1] **Drama Llama** (Sun et al. 2025): Focus on *Authorable Responsiveness*, *Storylets*, and resolving character inconsistency/hallucination.
  - [2] **WhatELSE** (Lu et al. 2025): Focus on *Narrative Spaces*, *Configurable Abstraction*, and handling unexpected player actions (causal reasoning).
  - [3] **STORY2GAME** (Zhou et al. 2025): Focus on *End-to-End Generation*, transforming text to game assets/logic.
- **Your Project Context**:
  - **AI Narrative Weaver**: Uses "World Rule System" (similar to Drama Llama's constraints?), Asynchronous multimodal generation (related to STORY2GAME?), and React+Vite architecture.
  - **Gap**: While these papers address specific sub-problems (character consistency, branching logic, asset gen), there is a lack of a unified **Web-based, Low-Latency, Multimodal System** that integrates "Hard Rules" with "LLM Flexibility" for real-time play.

## 2. Drafting the Document (`LITERATURE_REVIEW.md`)
- **Structure**:
  1.  **Critical Analysis of Academic Resources (相关学术资源和行业实践的批判性分析)**:
      - Analyze the 3 papers.
      - **Drama Llama**: Strong on character logic, but maybe too "scripted" (Storylets constraint).
      - **WhatELSE**: Excellent for "fluid narrative", but computationally expensive (latency issue).
      - **STORY2GAME**: Great for automation, but maybe "template-like" and lacks deep interactive mechanics.
  2.  **Exploration of Existing Solutions (现有解决方案、技术及相关工作的探索)**:
      - Discuss how current tech (LLMs) is used:
        - **Storylets** (Drama Llama) vs **End-to-End** (STORY2GAME).
        - **Causal Reasoning** (WhatELSE) vs **Rule Systems** (Your project).
  3.  **Identification of Knowledge Gaps (当前知识空白的识别)**:
      - **Latency vs Quality**: Existing papers often ignore the "Web Latency" bottleneck (which your project addresses with async decoupling).
      - **Rule Rigidity vs LLM Fluidity**: How to enforce "Hard Rules" (HP < 0 = Death) without breaking LLM immersion? Most papers focus on narrative consistency, not *game mechanic* consistency.
      - **Cost/Scale**: High token costs for long-context branching (your project's limitation).

## 3. Formatting
- **Bilingual Support**: Create the document in **Chinese and English** to match previous documentation style.
- **Citation**: Use standard APA style as provided.

## 4. Final Output
- A comprehensive `LITERATURE_REVIEW.md`.
