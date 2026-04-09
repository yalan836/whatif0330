# Plan: Revise INTERIM_REPORT.md Section 1

This plan outlines the steps to revise Section 1 (Research Objectives & Main Tasks) of `INTERIM_REPORT.md` based on the user's detailed, deepened framework.

## 1. Analysis of Requirements
- **Goal**: Rewrite Section 1 to be more academic and problem-oriented.
- **Constraints**:
  1.  **Remove Web Deployment**: Delete references to "Web", "React", "Vite" where they imply a specific web deployment choice (focus on "High-Performance Interaction Framework" instead).
  2.  **Add Image Generation**: Explicitly mention "Text Narrative & Image Scene Generation" which was missing in the user's provided text but is a core feature of the project.
  3.  **Format**: Use **Paragraph Style** (段落式) instead of bullet points for the main descriptions.

## 2. Content Restructuring strategy
- **1.1 Research Objectives (研究目标)**:
  - **1.1.1 Dynamic Narrative Space**: Focus on LLM breaking linear constraints via Dynamic Prompt Injection.
  - **1.1.2 High-Performance Framework (Modified)**: Remove "Web" specific phrasing. Focus on "Low-latency streaming architecture" and "Async processing" for AIGC.
  - **1.1.3 Consistency & State**: Focus on "State-Machine Driven Prompt Framework" to solve hallucinations/OOC.
  - **1.1.4 Multi-Model Evaluation**: Compare Gemini 1.5 Pro vs DeepSeek-V3 for cost/quality balance. *Add mention of Image Generation here or in a new point.* -> Let's integrate "Bi-modal Narrative" into 1.1.1 or 1.1.2 to satisfy the "Image Generation" requirement.
- **1.2 Main Tasks (主要任务)**:
  - **1.2.1 System Architecture & UI**: Retro Terminal style, Typewriter effect (remove "React/Vite" specifics if needed, or keep as tech stack but de-emphasize "Web Deployment").
  - **1.2.2 Narrative Engine & Multi-Model**: API adapter, SSE streaming. *Add Image Generation Task*: "Implementation of Bi-modal Generation Workflow" (Text + Image).
  - **1.2.3 Logic & State**: 5 Chapters, Global State Store, JSON formatted prompts.
  - **1.2.4 ASCII Map**: Force-directed algorithms, character rendering.
  - **1.2.5 Monitoring**: System Logs, Token tracking, automated testing.

## 3. Drafting the Content (Iterative Refinement)
- *Refining 1.1.2*: "High-Performance Interaction Framework Engineering". Focus on streaming/async, removing "Web architecture" keywords if possible, or framing it as "Client-Server" generic.
- *Adding Image Gen*:
  - In 1.1.1: "...and visually realized through generative imagery."
  - In 1.2.2: Add "Integration of Image Generation Models (e.g., Doubao) for dynamic scene visualization."
- *Formatting*: Convert the user's bullet points into cohesive paragraphs.

## 4. Execution Steps
1.  **Read** current `INTERIM_REPORT.md`.
2.  **Rewrite** Section 1 using the provided text, modified to:
    - Remove "Web deployment" specific constraints (keep it generic "System").
    - Insert "Text Narrative and Image Scene Generation" concepts.
    - Format as paragraphs.
3.  **Verify** against user constraints.

## 5. Final Output
- Updated Section 1 of `INTERIM_REPORT.md`.
