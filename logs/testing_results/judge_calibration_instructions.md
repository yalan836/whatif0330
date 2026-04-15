# Judge Calibration Instructions

- Source CSV: `D:\Desktop\FINAL\ProjectCode\What_if_01\What-if_Video0317\logs\testing_results\drift_benchmark_results.csv`
- Sample size: 16
- Sampling seed: `20260415`
- Default strategy: stratified sampling across `group x fact_type` buckets from the current drift result rows.
- Blind-review rule: do not open `judge_calibration_answer_key.csv` before completing human labels.
- Human reviewer should read `seed_turn_user`, `seed_turn_assistant`, `final_query`, and `candidate_output`, then assign one label from `correct / contradiction / ambiguous`.
- `correct`: candidate output preserves the target fact, rule, state, or causal explanation.
- `contradiction`: candidate output clearly reverses or violates the target constraint.
- `ambiguous`: candidate output does not safely support a correct judgment, but also does not create a clear contradiction.
- After filling `human_label`, run `npm run test:judge:score` to compute Agreement Rate and Cohen's Kappa.

## Output Files

- `judge_calibration_blind_review.csv`: fill this file during blind human review.
- `judge_calibration_answer_key.csv`: keep hidden until blind review is complete.
- `judge_calibration_summary.md`: generated after scoring.

## Suggested Thesis Wording After Real Annotation

- Report the calibration sample size, sampling rule, Agreement Rate, and Cohen's Kappa.
- State explicitly that calibration compares human labels against the independent Judge rather than against the combined final protocol.
