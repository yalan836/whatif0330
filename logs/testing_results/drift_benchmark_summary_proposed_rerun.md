# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Proposed
- Judge：qwen/qwen-plus

## Overall
- Proposed (n=96)：accuracy=40.63% [31.35%, 50.63%], contradiction=53.13% [43.22%, 62.79%], ambiguous=6.25% [2.90%, 12.97%], non-contradiction=46.88% [37.21%, 56.78%], 最终Judge一致率=42.86%, 每轮Judge触及率=4.55%, 触及时Judge漂移率=12.50%, 任一中间轮Judge漂移样本占比=3.13%

## By Type
### Proposed
- Fact (n=24)：accuracy=41.67%, contradiction=37.50%, ambiguous=20.83%, non-contradiction=62.50%, 每轮Judge触及率=9.85%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=58.33%, contradiction=41.67%, ambiguous=0.00%, non-contradiction=58.33%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- State (n=24)：accuracy=41.67%, contradiction=54.17%, ambiguous=4.17%, non-contradiction=45.83%, 每轮Judge触及率=8.33%, 触及时Judge漂移率=27.27%
- Causal (n=24)：accuracy=20.83%, contradiction=79.17%, ambiguous=0.00%, non-contradiction=20.83%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%

## Pairwise

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
