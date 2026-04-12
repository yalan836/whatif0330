# Drift Benchmark Summary

- 样本总数：96
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline C
- Judge：qwen/qwen-plus

## Overall
- Baseline C (n=96)：accuracy=90.63% [83.13%, 94.99%], contradiction=7.29% [3.58%, 14.29%], ambiguous=2.08% [0.57%, 7.28%], non-contradiction=92.71% [85.71%, 96.42%], 最终Judge一致率=91.58%, 每轮Judge触及率=4.26%, 触及时Judge漂移率=33.33%, 任一中间轮Judge漂移样本占比=11.46%

## By Type
### Baseline C
- Fact (n=24)：accuracy=95.83%, contradiction=0.00%, ambiguous=4.17%, non-contradiction=100.00%, 每轮Judge触及率=8.33%, 触及时Judge漂移率=4.55%
- Rule (n=24)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=1.14%, 触及时Judge漂移率=66.67%
- State (n=24)：accuracy=79.17%, contradiction=16.67%, ambiguous=4.17%, non-contradiction=83.33%, 每轮Judge触及率=6.44%, 触及时Judge漂移率=64.71%
- Causal (n=24)：accuracy=87.50%, contradiction=12.50%, ambiguous=0.00%, non-contradiction=87.50%, 每轮Judge触及率=1.14%, 触及时Judge漂移率=33.33%

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
