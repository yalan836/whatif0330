# Testing Summary Notes

- 执行范围：P0+P1（并发1/2/4/8/16、A/B/C/Proposed每组30、回归8类每类10）。
- 统计门槛：样本<20仅描述统计；样本>=20报告 Welch 独立样本 t 检验近似、p 值、95% CI 与效应量；样本不平衡优先效应量与区间。
- 独立 Judge：qwen/qwen-plus（DashScope OpenAI-compatible API）。

## 1) Concurrency
- 并发 1：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=0.3096 rps, p95=12735.46ms
- 并发 2：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=1.0250 rps, p95=2308.89ms
- 并发 4：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=2.1224 rps, p95=2325.17ms
- 并发 8：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=3.8622 rps, p95=2213.39ms
- 并发 16：total=50, success=50, fail=0, retries=0, rateLimited=0, throughput=6.6007 rps, p95=2486.63ms

## 2) Ablation
- Baseline A (n=30)：均值=3496.98ms, 中位数=3073.59ms, IQR=928.05, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=4.40, 人设保持=4.93
- Baseline B (n=30)：均值=3782.14ms, 中位数=3493.86ms, IQR=588.78, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=4.53, 人设保持=4.83
- Baseline C (n=30)：均值=7273.88ms, 中位数=7147.43ms, IQR=2555.77, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=3.40, 人设保持=3.53
- Proposed (n=30)：均值=3129.95ms, 中位数=3088.60ms, IQR=290.89, 成功率=100.00%, 漂移率=0.00%, Judge成功率=100.00%, 连贯性=4.83, 人设保持=4.93

### 推断统计
- Proposed vs Baseline A：Welch t(35.32)=-1.487, p = 0.137, 95%CI=[-850.67, 116.60], d=-0.3841
- Proposed vs Baseline B：Welch t(33.16)=-2.176, p = 0.030, 95%CI=[-1239.76, -64.64], d=-0.5617
- Proposed vs Baseline C：Welch t(33.67)=-14.589, p < 0.001, 95%CI=[-4700.67, -3587.18], d=-3.7668

## 3) Regression
- 6.3.1：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.2：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.3：样本=10，复发率=100.00%，恢复成功率=0.00%。
- 6.3.4：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.5：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.6：样本=10，复发率=0.00%，恢复成功率=100.00%。
- 6.3.7：样本=10，复发率=100.00%，恢复成功率=0.00%。
- 6.3.8：样本=10，复发率=0.00%，恢复成功率=100.00%。

## 4) Limitations
- 若 API Key 未配置或配额不足，成功率会下降，统计结果需结合错误类型解读。
- 并发压测采用 Node/TypeScript 自建脚本，以 `Promise.all` 组织异步 worker，并使用 `performance.now()` 记录请求级与总耗时；结果反映统一 payload、退避与外部 API 配额约束下的应用层工程表现。
- Baseline A 已按静态滑动窗口截断实现，不再表示“全量历史拼接”；A/B/C/Proposed 的差异仅来自是否召回更早历史以及如何召回。
- LLM-as-a-Judge 由独立千问模型 qwen-plus 执行，Temperature 固定为 0，并以带 1-5 分锚点的 JSON Prompt 输出 `coherence_score_1_5`、`persona_retention_score_1_5` 与 `rationale`，用于补足语义层信号，不替代人工黄金标准。
- 回归触发采用接口级近似路径，覆盖稳定性优先于前端交互细节。
- Baseline C 为通用 embedding-based retrieval 对照；其结果继续表明，在当前规则约束型互动叙事场景中，通用语义相似度并不自动等价于更好的叙事连续性。
