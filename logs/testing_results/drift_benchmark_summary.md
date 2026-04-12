# Drift Benchmark Summary

- 样本总数：4
- 类型覆盖：Fact / Rule / State / Causal
- 实验组：Baseline A, Baseline B, Baseline C, Proposed
- Judge：qwen/qwen-plus

## Overall
- Baseline A (n=4)：accuracy=25.00% [4.56%, 69.94%], contradiction=75.00% [30.06%, 95.44%], ambiguous=0.00% [0.00%, 48.99%], non-contradiction=25.00% [4.56%, 69.94%], 最终Judge一致率=25.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=NA, 任一中间轮Judge漂移样本占比=0.00%
- Baseline B (n=4)：accuracy=25.00% [4.56%, 69.94%], contradiction=75.00% [30.06%, 95.44%], ambiguous=0.00% [0.00%, 48.99%], non-contradiction=25.00% [4.56%, 69.94%], 最终Judge一致率=25.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=NA, 任一中间轮Judge漂移样本占比=0.00%
- Baseline C (n=4)：accuracy=100.00% [51.01%, 100.00%], contradiction=0.00% [0.00%, 48.99%], ambiguous=0.00% [0.00%, 48.99%], non-contradiction=100.00% [51.01%, 100.00%], 最终Judge一致率=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=NA, 任一中间轮Judge漂移样本占比=0.00%
- Proposed (n=4)：accuracy=100.00% [51.01%, 100.00%], contradiction=0.00% [0.00%, 48.99%], ambiguous=0.00% [0.00%, 48.99%], non-contradiction=100.00% [51.01%, 100.00%], 最终Judge一致率=100.00%, 每轮Judge触及率=21.88%, 触及时Judge漂移率=0.00%, 任一中间轮Judge漂移样本占比=0.00%

## By Type
### Baseline A
- Fact (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Rule (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- State (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Causal (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
### Baseline B
- Fact (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Rule (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- State (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Causal (n=1)：accuracy=0.00%, contradiction=100.00%, ambiguous=0.00%, non-contradiction=0.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
### Baseline C
- Fact (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Rule (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- State (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Causal (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
### Proposed
- Fact (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Rule (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=87.50%, 触及时Judge漂移率=0.00%
- State (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%
- Causal (n=1)：accuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 每轮Judge触及率=0.00%, 触及时Judge漂移率=0.00%

## Pairwise
- Proposed vs Baseline A：accuracy_diff=75.00pp, 95%CI=[32.56pp, 117.44pp], fisher_exact=0.1429; non_contradiction_diff=75.00pp, 95%CI=[32.56pp, 117.44pp], fisher_exact=0.1429
- Proposed vs Baseline B：accuracy_diff=75.00pp, 95%CI=[32.56pp, 117.44pp], fisher_exact=0.1429; non_contradiction_diff=75.00pp, 95%CI=[32.56pp, 117.44pp], fisher_exact=0.1429
- Proposed vs Baseline C：accuracy_diff=0.00pp, 95%CI=[0.00pp, 0.00pp], fisher_exact=1.0000; non_contradiction_diff=0.00pp, 95%CI=[0.00pp, 0.00pp], fisher_exact=1.0000

## Notes
- 最终轮分数现在正式拆分为 correct / contradiction / ambiguous 三类。
- 最终轮分数现在采用程序化判分优先、最终 Judge 语义纠偏的组合口径。
- 逐轮 Judge 先判断是否触及目标事实，只有触及时才统计漂移。
- 建议后续优先抽检 `final_score_source=judge_semantic_override`、`judge_semantic_ambiguous` 与 `no_programmatic_match`。
