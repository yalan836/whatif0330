# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline A
- Judge：qwen/qwen-plus

## Overall
- Baseline A (n=96)：accuracy=28.13% [20.11%, 37.83%], contradiction=58.33% [48.34%, 67.69%], ambiguous=13.54% [8.09%, 21.80%], non-contradiction=41.67% [32.31%, 51.66%], 最终Judge一致率=31.40%, 每轮Judge触及率=6.27%, 触及时Judge漂移率=18.33%, 任一中间轮Judge漂移样本占比=8.33%

## By Type
### Baseline A
- Fact (n=24)：accuracy=25.00%, contradiction=62.50%, ambiguous=12.50%, non-contradiction=37.50%, 每轮Judge触及率=11.36%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=75.00%, contradiction=25.00%, ambiguous=0.00%, non-contradiction=75.00%, 每轮Judge触及率=4.17%, 触及时Judge漂移率=27.27%
- State (n=24)：accuracy=12.50%, contradiction=83.33%, ambiguous=4.17%, non-contradiction=16.67%, 每轮Judge触及率=6.82%, 触及时Judge漂移率=38.89%
- Causal (n=24)：accuracy=0.00%, contradiction=62.50%, ambiguous=37.50%, non-contradiction=37.50%, 每轮Judge触及率=0.61%, 触及时Judge漂移率=100.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
