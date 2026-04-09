# Plan: Restructure and Enhance RESEARCH_METHODOLOGY.md

This plan outlines the steps to restructure `RESEARCH_METHODOLOGY.md` according to the user's provided framework, incorporate new user testing data, and generate additional visualizations for the quantitative analysis sections.

## 1. Analysis & Data Preparation
- **Review New Requirements**:
  - **Methodology**: Adopt "Mixed Methods" / "Developmental Research".
  - **Data Collection**: Add "User Testing" (6 participants) and "Semi-structured Interviews".
  - **Data Analysis**: Add "Quantitative (Survival Rate, Branch Coverage)" and "Qualitative (Thematic Analysis)".
  - **Philosophy**: Adopt "Positivism" and "Design Science Research".
  - **Strategy**: Add "A/B Testing" (DeepSeek vs Gemini).
- **New Visualization Needs**:
  - **User Testing Stats**: Average dwell time per user type (Bar Chart).
  - **A/B Testing Comparison**: DeepSeek vs Gemini (Response Time & Narrative Quality Score).
  - **Survival Rate**: Player survival rate across chapters (Line/Area Chart).

## 2. Script Development (`generate_additional_charts.py`)
- Create a new Python script to generate SVG charts for the new sections:
  1.  `user_dwell_time.svg`: Bar chart showing average dwell time for the 6 users.
  2.  `ab_test_comparison.svg`: Grouped bar chart comparing Gemini (4-10s, high quality) vs DeepSeek (mechanical, slower).
  3.  `player_survival_rate.svg`: Simulated survival rate curve based on the "HP zero" feedback.

## 3. Document Restructuring (`RESEARCH_METHODOLOGY.md`)
- **Rewrite Section 1 (Research Methods)**: Focus on Developmental Research & Mixed Methods.
- **Rewrite Section 2 (Data Collection)**:
  - Keep "System Logs".
  - **Add "User Testing"**: Detail the 6 users' behaviors and dwell times.
  - **Add "Interviews"**: Summarize the feedback (Rules, Narrative, UI).
- **Rewrite Section 3 (Data Analysis)**:
  - Quantitative: Survival rates, branch coverage.
  - Qualitative: Thematic analysis of hallucinations/logic gaps.
- **Rewrite Section 4 (Philosophy & Strategy)**:
  - Philosophy: Positivism (Optimization = Stability).
  - Strategy: Design Science Research (Build-Measure-Learn).
- **Rewrite Section 5 (Experiment Strategy)**:
  - **Add "A/B Testing"**: DeepSeek vs Gemini comparison details.
- **Formatting**: Ensure all text is **English only** (as requested: "need full English") or **Bilingual** (User said "image needs full English", but for doc "modify RESEARCH_METHODOLOGY.md... attention generated images need full English". User input text is mixed. I will stick to **Bilingual** for the document text to match previous style, but ensure **Charts are Full English**). *Correction*: User said "generated images need full English" and "modify doc... according to my framework". I will maintain the bilingual document structure but ensure all *new* charts are English-only.

## 4. Execution Steps
1.  **Generate Charts**: Run `generate_additional_charts.py`.
2.  **Update Document**: Rewrite `RESEARCH_METHODOLOGY.md` section by section with the new content.
3.  **Verify**: Check that all 5 sections match the user's prompt exactly.

## 5. Final Output
- A restructured `RESEARCH_METHODOLOGY.md` with new data and visualizations.
