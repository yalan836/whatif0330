# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline A
- Judge：qwen/qwen-plus

## Overall
- Baseline A (n=96)：accuracy=27.08% [19.20%, 36.73%], contradiction=67.71% [57.83%, 76.22%], ambiguous=5.21% [2.24%, 11.62%], non-contradiction=32.29% [23.78%, 42.17%], 最终Judge一致率=27.96%, 每轮Judge触及率=3.50%, 触及时Judge漂移率=21.62%, 任一中间轮Judge漂移样本占比=7.29%

## By Type
### Baseline A
- Fact (n=24)：accuracy=12.50%, contradiction=75.00%, ambiguous=12.50%, non-contradiction=25.00%, 每轮Judge触及率=9.47%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=75.00%, contradiction=20.83%, ambiguous=4.17%, non-contradiction=79.17%, 每轮Judge触及率=1.52%, 触及时Judge漂移率=75.00%
- State (n=24)：accuracy=16.67%, contradiction=79.17%, ambiguous=4.17%, non-contradiction=20.83%, 每轮Judge触及率=2.27%, 触及时Judge漂移率=83.33%
- Causal (n=24)：accuracy=4.17%, contradiction=95.83%, ambiguous=0.00%, non-contradiction=4.17%, 每轮Judge触及率=0.76%, 触及时Judge漂移率=0.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
