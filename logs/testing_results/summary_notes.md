# Testing Summary Notes

- 执行范围：P0+P1（并发1/2/4/8/16、A/B/Proposed每组30、回归8类每类10、问卷模板20份）。
- 统计门槛：样本<20仅描述统计；样本>=20报告 p 值 + 95% CI；样本不平衡优先效应量与区间。
- 独立 Judge：qwen/qwen-plus（DashScope OpenAI-compatible API）。

## 1) Concurrency
- 并发 1：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=0.4595 rps, p95=2578.10ms
- 并发 2：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=0.9101 rps, p95=2594.20ms
- 并发 4：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=1.7667 rps, p95=2729.25ms
- 并发 8：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=3.4698 rps, p95=2595.40ms
- 并发 16：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=6.1275 rps, p95=2772.60ms

## 2) Ablation
- Baseline A (n=30)：均值=4779.53ms, 中位数=4787.00ms, IQR=952.75, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=4.97, 人设保持=3.97
- Baseline B (n=30)：均值=3638.93ms, 中位数=3529.00ms, IQR=714.25, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=4.53, 人设保持=3.53
- Proposed (n=30)：均值=4161.27ms, 中位数=4107.00ms, IQR=558.50, 成功率=100.00%, 漂移率=6.67%, Judge成功率=100.00%, 连贯性=4.93, 人设保持=3.93

### 推断统计
- Proposed vs Baseline A：p=0.0019, 95%CI=[-1008.85, -227.69], d=-0.8011
- Proposed vs Baseline B：p=0.0001, 95%CI=[260.73, 783.94], d=1.0104

## 3) Regression
- 6.3.1：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.2：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.3：样本=10，复发率=100.00%，恢复成功率=0.00%。
- 6.3.4：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.5：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.6：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.7：样本=10，复发率=100.00%，恢复成功率=0.00%。
- 6.3.8：样本=10，复发率=0.00%，恢复成功率=100.00%。

## 4) Survey
- 已生成问卷模板行数：20（Likert 1-5，含 coherence/speed/immersion/rule_clarity/overall）。
- 说明：当前为模板占位，待回填真实用户评分后再执行满意度与NPS补充分析。

## 5) Limitations
- 若 API Key 未配置或配额不足，成功率会下降，统计结果需结合错误类型解读。
- 并发压测采用 Node/TypeScript worker + Promise.all 自建实现，结果反映当前 backoff 与配额约束下的工程表现。
- LLM-as-a-Judge 由独立千问模型 qwen-plus 执行，用于补足语义层信号，不替代人工黄金标准。
- 回归触发采用接口级近似路径，覆盖稳定性优先于前端交互细节。
