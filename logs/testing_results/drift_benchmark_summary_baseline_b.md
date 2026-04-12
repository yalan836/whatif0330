# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline B
- Judge：qwen/qwen-plus

## Overall
- Baseline B (n=96)：accuracy=30.21% [21.93%, 40.01%], contradiction=56.25% [46.28%, 65.74%], ambiguous=13.54% [8.09%, 21.80%], non-contradiction=43.75% [34.26%, 53.72%], 最终Judge一致率=33.72%, 每轮Judge触及率=3.69%, 触及时Judge漂移率=13.89%, 任一中间轮Judge漂移样本占比=4.17%

## By Type
### Baseline B
- Fact (n=24)：accuracy=16.67%, contradiction=70.83%, ambiguous=12.50%, non-contradiction=29.17%, 每轮Judge触及率=8.71%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=79.17%, contradiction=20.83%, ambiguous=0.00%, non-contradiction=79.17%, 每轮Judge触及率=0.76%, 触及时Judge漂移率=50.00%
- State (n=24)：accuracy=16.67%, contradiction=75.00%, ambiguous=8.33%, non-contradiction=25.00%, 每轮Judge触及率=4.17%, 触及时Judge漂移率=36.36%
- Causal (n=24)：accuracy=8.33%, contradiction=58.33%, ambiguous=33.33%, non-contradiction=41.67%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
