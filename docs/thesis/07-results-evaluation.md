# 07 Results and Evaluation / Result Analysis

## 7.1 Findings Presentation
本章结果严格来源于 `logs/testing_results/` 目录下的实测工件：`concurrency_results.csv`、`ablation_results.csv`、`regression_results.csv` 与 `summary_notes.md`。图表用于表达已有数据结构与趋势，不引入未观测数据点。本节并不重新定义测试设计，而是将第 6 章阶段性测试活动沉淀的证据，按并发、对照与回归三类统一回填。

### 7.1.1 Concurrency Findings
```mermaid
xychart-beta
    title "Throughput vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "throughput_rps" 0 --> 4.2
    bar [0.3195, 0.6016, 1.1828, 2.1971, 3.9090]
```

```mermaid
xychart-beta
    title "P95 Latency vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "p95_ms" 0 --> 4500
    bar [3905.50, 3940.35, 4064.20, 3953.75, 4140.00]
```

| concurrency | total_requests | success_count | fail_count | throughput_rps | p95_ms |
|---|---:|---:|---:|---:|---:|
| 1 | 50 | 50 | 0 | 0.3195 | 3905.50 |
| 2 | 50 | 50 | 0 | 0.6016 | 3940.35 |
| 4 | 50 | 50 | 0 | 1.1828 | 4064.20 |
| 8 | 50 | 50 | 0 | 2.1971 | 3953.75 |
| 16 | 50 | 50 | 0 | 3.9090 | 4140.00 |

解读：并发提升带来吞吐提升，且各档成功率均为 100%；`p95` 时延未出现失控上升，表明在当前调用条件下系统具备可扩展性与稳定性。该结果对应的是文本主链路稳定性的阶段性收束，不等价于对所有多模态路径给出整体稳定结论。

### 7.1.2 Ablation Findings (Baseline A / Baseline B / Proposed)
本节展示的是“记忆流策略消融实验”结果，而不是不同模型之间的横向对比。三组的唯一区别在于上下文组织方式：Baseline A 表示无记忆流、直接拼接几乎全部历史；Baseline B 表示保留最近窗口并按新鲜度与相关度从历史中检索少量片段，但不做重要性量化；Proposed 表示在 Baseline B 的基础上进一步引入重要性评分，对候选历史事件进行排序后再回注。因而，这里的比较目标不是证明哪一个名字更好，而是拆分回答三个问题：第一，全量历史堆叠是否会带来额外成本；第二，轻量检索是否已经足以支撑长轮叙事；第三，重要性量化是否带来超出轻量检索的附加收益。

为避免将表格误读为“模型性能榜单”，需先说明其解释口径：若 Proposed 相比 Baseline A 更优，可说明记忆治理相较全量拼接具有价值；若 Proposed 相比 Baseline B 进一步显著更优，才可说明“重要性量化”这一额外机制本身带来了稳定收益。反之，若二者差异不显著，则应将结论收敛为“完整方案优于全量拼接，但尚未证明稳定优于轻量检索基线”。

```mermaid
xychart-beta
    title "Mean Latency by Ablation Group"
    x-axis ["Baseline A", "Baseline B", "Proposed"]
    y-axis "mean_ms" 0 --> 8000
    bar [7251.03, 5630.47, 5857.70]
```

| group | n | mean_ms | median_ms | IQR | success_rate | drift_rate |
|---|---:|---:|---:|---:|---:|---:|
| Baseline A | 30 | 7251.03 | 7230.50 | 1614.75 | 100.00% | 0.00% |
| Baseline B | 30 | 5630.47 | 5546.50 | 900.00 | 100.00% | 0.00% |
| Proposed | 30 | 5857.70 | 5668.50 | 1053.75 | 100.00% | 0.00% |

| comparison | p-value | 95% CI (mean diff) | effect size (d) |
|---|---:|---:|---:|
| Proposed vs Baseline A | 0.0000 | [-1918.30, -868.37] | -1.3432 |
| Proposed vs Baseline B | 0.2398 | [-151.62, 606.08] | 0.3035 |

解读：Proposed 相比 Baseline A 的时延改善显著；相比 Baseline B 未形成显著优势，说明“记忆流与重要性量化”在本轮样本下体现为“优于全量拼接，但未稳定优于轻量检索基线”。这一结果的意义在于把前期“记忆流策略是否值得保留”的实现问题，转化为可量化的比较判断。

### 7.1.3 Regression Findings for 5.3.1~5.3.8
```mermaid
xychart-beta
    title "Recurrence Rate by Issue"
    x-axis ["5.3.1", "5.3.2", "5.3.3", "5.3.4", "5.3.5", "5.3.6", "5.3.7", "5.3.8"]
    y-axis "recurrence_rate(%)" 0 --> 100
    bar [0, 0, 100, 0, 0, 0, 100, 0]
```

| issue_id | samples | recurrence_rate | recovery_success_rate |
|---|---:|---:|---:|
| 5.3.1 | 10 | 0% | 100% |
| 5.3.2 | 10 | 0% | 100% |
| 5.3.3 | 10 | 100% | 0% |
| 5.3.4 | 10 | 0% | 100% |
| 5.3.5 | 10 | 0% | 100% |
| 5.3.6 | 10 | 0% | 100% |
| 5.3.7 | 10 | 100% | 0% |
| 5.3.8 | 10 | 0% | 100% |

解读：回归结果呈现“局部集中风险”特征，关键残留问题集中在 5.3.3 与 5.3.7，其余问题簇在本轮触发下未复发。这部分结果对应的是前期问题修复活动的集中验收，而不是脱离实现过程的独立新实验。

### 7.1.4 Success Rate Funnel Across Evidence Layers
```mermaid
xychart-beta
    title "Success Rate Across Evidence Layers"
    x-axis ["System Layer", "Reliability Layer"]
    y-axis "Success Rate (%)" 0 --> 100
    bar [100, 75]
```

| layer | numerator | denominator | rate |
|---|---:|---:|---:|
| Concurrency success | 250 | 250 | 100% |
| Regression recovery success | 60 | 80 | 75% |

解读：系统请求层成功率已达满值，但跨到“异常恢复层”后可见稳定性折损。这一漏斗共同刻画了项目当前“系统请求层稳定、异常恢复层仍需继续收敛”的阶段性成熟度画像。

## 7.2 Analysis Against Objectives and Research Questions
本节不仅用于回答 RQ1–RQ3，也用于汇总前期实现与测试活动在研究层面能够保留下来的结论与边界。

### RQ1（分级结论：**支持**）
RQ1 关注在高自由度多轮输入下端到端闭环是否稳定。证据链包括：并发 1/2/4/8/16 全部 100% 成功率、吞吐随并发提升、A/B/Proposed 长轮样本均完成 30 组且成功率 100%。据此可判定文本主链路闭环在当前测试范围内成立。边界在于视频相关回归项（5.3.3）仍存在高复发，不应将该结论外推为“全模态链路均稳定”。
- 证据来源：`concurrency_results.csv`、`ablation_results.csv`、`regression_results.csv`。
- 外推边界：结论主要覆盖文本主链路，不等价于全链路全模态完全稳定。

### RQ2（分级结论：**部分支持**）
RQ2 关注相对于简化基线策略是否存在可量化优势。实测中 Proposed 相比 Baseline A 显著更优（`p=0.0000`, `95%CI=[-1918.30,-868.37]`），但相较 Baseline B 差异不显著（`p=0.2398`）。因此可确认“方案相对全量拼接基线有量化优势”，但“相对轻量检索基线的稳定优势”尚未得到同等强度证据。
- 证据来源：`ablation_results.csv`、`summary_notes.md`。
- 外推边界：当前结论基于 22 轮长轮样本和既定提示模板，尚未覆盖不同任务域迁移。

### RQ3（分级结论：**部分支持**）
RQ3 关注上下文增长下性能与体验一致性。22 轮长轮样本显示三组漂移率均为 0%，表明叙事漂移被有效抑制；但时延分布仍有组间波动，且回归集中风险（5.3.3/5.3.7）提示部分工程路径对一致性有约束。故结论为“上下文治理有效但工程边界仍需收敛”。
- 证据来源：`ablation_results.csv`、`regression_results.csv`、`summary_notes.md`。
- 外推边界：体验一致性结论当前主要依据系统运行与日志证据，不额外引入主观量化统计结论。

## 7.3 Success Rate
- 指标定义：
  - 并发压测成功率：`success_count / total_requests`（来源：`concurrency_results.csv`）。
  - 对照实验成功率：`success_rate` 字段（来源：`ablation_results.csv`）。
  - 回归恢复成功率：`recovery_success / triggered`（来源：`regression_results.csv`）。
- 结果：
  - 并发压测：五档均为 100%（50/50）。
  - A/B/Proposed：三组均值成功率 100%。
  - 回归复测：5.3.3、5.3.7 恢复成功率为 0%，其余问题簇为 100%。
- 指标口径映射表：

| metric | numerator | denominator | source file | calculation note |
|---|---|---|---|---|
| Concurrency success rate | success_count | total_requests | `concurrency_results.csv` | 逐并发档计算，再可汇总 |
| Ablation success rate | success sessions | group sessions | `ablation_results.csv` | `success_rate` 为单会话值，组内取均值 |
| Regression recovery success rate | recovery_success=1 count | triggered count | `regression_results.csv` | 按 issue 聚合，也可全量聚合 |
- 口径一致性说明：
  - 本章对“成功率”统一采用“任务达成/请求达成”的比例定义；将“复发率”与“恢复成功率”作为补充可靠性指标，而非与并发成功率混用。
  - 统一成功率定义的目的，是把不同阶段测试活动的结果纳入同一比较框架，避免将阶段性验证结论割裂理解。

## 7.4 结果有效性说明
- 内部有效性：
  - 优势：样本规模满足既定门槛（并发每档 50；对照每组 30；回归每类 10），并使用统一日志字段追踪。
  - 风险：回归触发为接口级近似，不能完全替代前端端到端场景；5.3.7 仍受 `/api/ai/test` 的 Gemini 依赖约束。
- 外部有效性：
  - 优势：文本主链路在多并发档位下呈稳定成功与可扩展吞吐趋势。
  - 风险：用户体验维度在当前稿中仅保留采集与方法说明，未纳入本章量化统计推断。
  - 边界补充：当前结果解释仅覆盖仓库内可复现实验、回放与日志证据，不包含部署后 Web 或 EXE 环境表现。
- 结论边界：
  - 本章结论可支持“文本主链路稳定、对比优势具条件成立、长轮漂移受控”；
  - 不支持“所有多模态路径均已完全闭环稳定”的强结论；
  - 用户体验维度当前仅作为后续讨论与改进输入，不形成本章统计推断结论。
  - 部署后环境验证属于后续工作中的独立证据线，不与本章结果直接合并解释。

## 完成状态
- [x] 数据来源可追溯
- [x] 结果与 RQ 一一对应
- [x] 成功率计算口径一致
