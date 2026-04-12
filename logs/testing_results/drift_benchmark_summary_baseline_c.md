# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline C
- Judge：qwen/qwen-plus

## Overall
- Baseline C (n=58)：accuracy=94.83% [85.86%, 98.23%], contradiction=3.45% [0.95%, 11.73%], ambiguous=1.72% [0.30%, 9.14%], non-contradiction=96.55% [88.27%, 99.05%], 最终Judge一致率=96.49%, 每轮Judge触及率=5.05%, 触及时Judge漂移率=25.00%, 任一中间轮Judge漂移样本占比=10.34%

## By Type
### Baseline C
- Fact (n=24)：accuracy=95.83%, contradiction=0.00%, ambiguous=4.17%, non-contradiction=100.00%, 每轮Judge触及率=8.33%, 触及时Judge漂移率=4.55%
- Rule (n=18)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=1.03%, 触及时Judge漂移率=50.00%
- State (n=8)：accuracy=87.50%, contradiction=12.50%, ambiguous=0.00%, non-contradiction=87.50%, 每轮Judge触及率=9.09%, 触及时Judge漂移率=75.00%
- Causal (n=8)：accuracy=87.50%, contradiction=12.50%, ambiguous=0.00%, non-contradiction=87.50%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
