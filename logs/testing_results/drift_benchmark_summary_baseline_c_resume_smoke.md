# Drift Benchmark Summary

- 样本总数：1
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline C
- Judge：qwen/qwen-plus

## Overall
- Baseline C (n=1)：accuracy=100.00% [20.65%, 100.00%], contradiction=0.00% [0.00%, 79.35%], ambiguous=0.00% [0.00%, 79.35%], non-contradiction=100.00% [20.65%, 100.00%], 最终Judge一致率=100.00%, 每轮Judge触及率=NA, 触及时Judge漂移率=NA, 任一中间轮Judge漂移样本占比=0.00%

## By Type
### Baseline C
- Fact (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Rule (n=0)：accuracy=0.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- State (n=0)：accuracy=0.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Causal (n=0)：accuracy=0.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
