# Judge Calibration Summary

- Completed cases: 16
- Blind review CSV: `D:\Desktop\FINAL\ProjectCode\What_if_01\What-if_Video0317\logs\testing_results\judge_calibration_blind_review.csv`
- Answer key CSV: `D:\Desktop\FINAL\ProjectCode\What_if_01\What-if_Video0317\logs\testing_results\judge_calibration_answer_key.csv`

## Human vs Judge

- Agreement Rate: 81.25%
- Cohen's Kappa: 0.6620

## Human vs Final Combined Label

- Agreement Rate: 81.25%
- Cohen's Kappa: 0.6620

## Human vs Judge Confusion Matrix

| human \ judge | correct | contradiction | ambiguous |
|---|---:|---:|---:|
| correct | 9 | 0 | 0 |
| contradiction | 0 | 4 | 0 |
| ambiguous | 1 | 2 | 0 |

## Note

- `Human vs Judge` directly answers whether the independent Judge aligns with blind human labels.
- `Human vs Final Combined Label` is supplementary because the paper reports the combined protocol rather than the Judge alone.
