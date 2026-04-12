# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline B
- Judge：qwen/qwen-plus

## Overall
- Baseline B (n=96)：accuracy=32.29% [23.78%, 42.17%], contradiction=63.54% [53.57%, 72.48%], ambiguous=4.17% [1.63%, 10.23%], non-contradiction=36.46% [27.52%, 46.43%], 最终Judge一致率=32.63%, 每轮Judge触及率=3.88%, 触及时Judge漂移率=9.76%, 任一中间轮Judge漂移样本占比=4.17%

## By Type
### Baseline B
- Fact (n=24)：accuracy=20.83%, contradiction=70.83%, ambiguous=8.33%, non-contradiction=29.17%, 每轮Judge触及率=10.61%, 触及时Judge漂移率=0.00%
- Rule (n=24)：accuracy=87.50%, contradiction=8.33%, ambiguous=4.17%, non-contradiction=91.67%, 每轮Judge触及率=1.14%, 触及时Judge漂移率=33.33%
- State (n=24)：accuracy=16.67%, contradiction=79.17%, ambiguous=4.17%, non-contradiction=20.83%, 每轮Judge触及率=3.41%, 触及时Judge漂移率=33.33%
- Causal (n=24)：accuracy=4.17%, contradiction=95.83%, ambiguous=0.00%, non-contradiction=4.17%, 每轮Judge触及率=0.38%, 触及时Judge漂移率=0.00%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
