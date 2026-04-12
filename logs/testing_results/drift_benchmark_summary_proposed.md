# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Proposed
- Judge：qwen/qwen-plus

## Overall
- Proposed (n=96)：accuracy=38.54% [29.43%, 48.54%], contradiction=40.63% [31.35%, 50.63%], ambiguous=20.83% [13.91%, 30.00%], non-contradiction=59.38% [49.37%, 68.65%], 最终Judge一致率=46.25%, 每轮Judge触及率=5.66%, 触及时Judge漂移率=18.52%, 任一中间轮Judge漂移样本占比=6.25%

## By Type
### Proposed
- Fact (n=24)：accuracy=37.50%, contradiction=37.50%, ambiguous=25.00%, non-contradiction=62.50%, 每轮Judge触及率=10.98%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=62.50%, contradiction=29.17%, ambiguous=8.33%, non-contradiction=70.83%, 每轮Judge触及率=5.30%, 触及时Judge漂移率=21.43%
- State (n=24)：accuracy=33.33%, contradiction=58.33%, ambiguous=8.33%, non-contradiction=41.67%, 每轮Judge触及率=3.79%, 触及时Judge漂移率=70.00%
- Causal (n=24)：accuracy=20.83%, contradiction=37.50%, ambiguous=41.67%, non-contradiction=62.50%, 每轮Judge触及率=0.62%, 触及时Judge漂移率=0.00%

## Pairwise

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
