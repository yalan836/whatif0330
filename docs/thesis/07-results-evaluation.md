# 07 Results and Analysis

## 7.1 Empirical Findings
本章集中呈现论文的主结果，所有结果均严格来源于测试结果。

### 7.1.1 Single-Response Latency Tests for Text, Image, and Video
本节汇总单次文本、图像与视频链路的请求级时延证据，并将上下文窗口增长趋势作为同一测试小节中的延伸观察。该结果用于回答两个工程问题：其一，文本主链路、图像链路与视频恢复路径的真实代价是否处于同一量级；其二，随着上下文累积，token 增长是否会同步抬高请求级成本。为避免正文重复罗列数值，本节以统计图概括主要趋势，后续表格仅保留当前仓库中可直接复核的成功样本与恢复工件。

```mermaid
xychart-beta
    title "Mean Latency Across Single-Response Test Slices"
    x-axis ["DeepSeek Text","Doubao Image","Video Join","Video Recovery"]
    y-axis "Mean Latency (ms)" 0 --> 25000
    bar [4777.84, 11831.85, 80.32, 23041.20]
```

*Figure 7-1. Mean latency across single-response test slices.*

Figure 7-1 表明，文本成功生成的单次耗时处于秒级区间，豆包图像链路显著高于文本链路，而视频 `join` 端点本身返回较快；真正高成本的部分集中在视频异常后的完整恢复路径。

```mermaid
xychart-beta
    title "Context-Window Growth Trend"
    x-axis ["gap=8","gap=10","gap=12","gap=14"]
    y-axis "Avg Duration (ms)" 0 --> 5500
    bar [4441.97, 4675.17, 4980.72, 5013.49]
```

*Figure 7-2. Context-window growth trend under increasing round gaps.*

Figure 7-2 显示，随着 `round_gap` 增长，平均请求耗时整体上升，说明上下文累积会持续抬高请求成本。对应的 token 统计见表格，可见输出 token 同样随窗口增长而上升，因此第 7 章后续对上下文检索与裁剪机制收益的解释需要同时考虑质量提升与成本增加这两个维度。补充结果如下表所示，且仅纳入当前工件中保留可复核时延样本的链路。

*Table 7-1. Single-response latency evidence across text, image, and video slices.*

| evidence slice | source | n | mean latency (ms) | range (ms) | interpretation |
|---|---|---:|---:|---:|---|
| Text generation (`DeepSeek`) | `drift_benchmark_results_*.csv` | 384 | 4777.84 | 1151.51-9240.79 | 成功生成样本，可作为单次文本响应主补充指标 |
| Image endpoint (`Doubao`) | `unified_events.jsonl` | 40 | 11831.85 | 82-29763 | 反映异步图像链路的接口级与恢复级时延波动 |
| Video join endpoint (`Doubao` chain) | `unified_events.jsonl` | 40 | 80.32 | 20-952 | 反映视频拼接/连接检测的返回边界 |
| Video recovery path | `regression_results.csv` | 10 | 23041.20 | 17866-28907 | 反映多模态异步链路的高耗时恢复成本 |

*Table 7-2. Context growth trend by round gap, latency, and token usage.*

| round_gap | n | avg duration (ms) | avg input tokens | avg output tokens |
|---|---:|---:|---:|---:|
| 8 | 96 | 4441.97 | 1236.42 | 104.75 |
| 10 | 96 | 4675.17 | 1384.43 | 112.62 |
| 12 | 96 | 4980.72 | 1376.30 | 115.56 |
| 14 | 96 | 5013.49 | 1322.68 | 118.32 |

### 7.1.2 Four-Group Drift Tests
四组三分类漂移评测将“事实保持、规则遵循、状态一致性与跨轮因果延续”作为主评测对象。四组分别为：Baseline A 表示静态最近窗口截断，Baseline B 表示轻量启发式检索，Baseline C 表示基于 token overlap、线性 recency 与角色权重组合排序的启发式动态记忆流，Proposed 表示通用向量检索。该命名用于统一后文结果与讨论。这里需要再次强调，第 7 章结果建立在第 6 章定义的共享用户脚本、自适应闭环协议之上：四组共享同一 seed turn、同一后续 user prompts 与同一 final query，但不采用 teacher forcing，因此各组在中间轮会依据自身历史自然分岔。

在当前正式结果中，Proposed 在整体 accuracy 与 non-contradiction 上数值最高，说明在当前共享用户脚本与统一判分协议下，通用向量检索对关键约束线索的覆盖最稳定；Baseline C 虽优于 Baseline A/B，但仍未达到 Proposed 的整体水平。

*Table 7-3. Four-group drift benchmark overall results.*

| group | n | accuracy | contradiction | ambiguous | non-contradiction | final_judge_agreement | judge_contact_rate | judge_drift_when_contacted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline A | 96 | 27.08% | 67.71% | 5.21% | 32.29% | 27.96% | 3.50% | 21.62% |
| Baseline B | 96 | 32.29% | 63.54% | 4.17% | 36.46% | 32.63% | 3.88% | 9.76% |
| Baseline C | 96 | 40.63% | 53.13% | 6.25% | 46.88% | 42.86% | 4.55% | 12.50% |
| Proposed | 96 | 90.63% | 7.29% | 2.08% | 92.71% | 91.58% | 4.26% | 33.33% |

按类型拆分后，这一差异仍然成立。`Fact` 主要反映离散叙事实体是否被记住，`Rule` 检验行为边界是否被遵守，`State` 关注运行时世界状态是否被持续跟踪，`Causal` 则检验系统能否跨轮保持“事件为何发生”的解释链。`Proposed` 在四类中整体保持最稳定，而 Baseline C 虽然相较 A/B 有所改善，但在 `State` 与 `Causal` 上仍暴露出明显短板。完整分类结果保留在 Table 7-4 中，更多协议细节见 Appendix E。

*Table 7-4. Four-group drift benchmark results by fact type.*

| group | type | n | accuracy | contradiction | ambiguous | non-contradiction |
|---|---|---:|---:|---:|---:|---:|
| Baseline A | Fact | 24 | 12.50% | 75.00% | 12.50% | 25.00% |
| Baseline A | Rule | 24 | 75.00% | 20.83% | 4.17% | 79.17% |
| Baseline A | State | 24 | 16.67% | 79.17% | 4.17% | 20.83% |
| Baseline A | Causal | 24 | 4.17% | 95.83% | 0.00% | 4.17% |
| Baseline B | Fact | 24 | 20.83% | 70.83% | 8.33% | 29.17% |
| Baseline B | Rule | 24 | 87.50% | 8.33% | 4.17% | 91.67% |
| Baseline B | State | 24 | 16.67% | 79.17% | 4.17% | 20.83% |
| Baseline B | Causal | 24 | 4.17% | 95.83% | 0.00% | 4.17% |
| Baseline C | Fact | 24 | 41.67% | 37.50% | 20.83% | 62.50% |
| Baseline C | Rule | 24 | 58.33% | 41.67% | 0.00% | 58.33% |
| Baseline C | State | 24 | 41.67% | 54.17% | 4.17% | 45.83% |
| Baseline C | Causal | 24 | 20.83% | 79.17% | 0.00% | 20.83% |
| Proposed | Fact | 24 | 95.83% | 0.00% | 4.17% | 100.00% |
| Proposed | Rule | 24 | 100.00% | 0.00% | 0.00% | 100.00% |
| Proposed | State | 24 | 79.17% | 16.67% | 4.17% | 83.33% |
| Proposed | Causal | 24 | 87.50% | 12.50% | 0.00% | 87.50% |

综合 Table 7-3 与 Table 7-4，可以看出四组在当前协议下呈现稳定的数值分层：Proposed 最高，Baseline C 次之，Baseline A/B 较弱。尤其值得注意的是，Baseline C 并未稳定超越通用向量检索，这意味着当前启发式动态记忆流并不自动等价于更强的结构化约束保持。这里的比较结论应被理解为“在共享起点、共享用户脚本、统一预算与统一 rubric 下的相对结果”，而不是对所有互动叙事场景都成立的普遍排序。对异常信号的最小必要回看表明，剩余失败主要仍集中在上下文召回不足、生成与状态协调不一致，以及外部链路异常三类失败来源；其中特别是 Baseline C 在 `State` 与 `Causal` 上的短板，将在第 8 章进一步讨论。

## 7.2 Interpretation Against Research Questions
本节在前述结果呈现基础上，进一步围绕 RQ1–RQ3 展开综合分析。

RQ1 关注的问题是：在高自由度输入、多轮推进以及外部模型调用共同作用的条件下，系统是否具备可解释的端到端运行能力。本文主要通过单请求时延、上下文窗口增长趋势、异常恢复路径与四组三分类评测中的任务完成情况，验证文本主链路是否维持基本请求成功、可解释成本与可追踪恢复行为。测试结果表明，文本主链路能够稳定完成结构化生成请求，但多模态链路的恢复成本与异步回填失配风险仍不可忽略。

RQ2 关注的问题是：量化评估不同上下文检索与裁剪机制的实际收益。最新四组三分类漂移评测给出清晰结果：在事实、规则、状态与因果约束保持这一统一协议下，不同机制之间呈现可观测差异，其中 Proposed 数值最高，Baseline C 次之，Baseline A/B 最弱，因此 RQ2 可以被判定为“支持”。这表明，在统一最近窗口、统一历史召回预算、共享用户脚本与统一三分类判分协议下，检索机制本身会改变结构化约束保持结果。

RQ3 关注的问题是：当交互轮次持续增加、上下文规模不断累积时，系统是否能够在 token 成本、请求时延、异步恢复与关键约束保持之间维持基本可解释性，而不是随着对话延长迅速出现叙事漂移、状态失配或恢复代价失控。新的三分类评测为这一问题提供了更可复核的回答路径，因为它能够明确区分“答对”“明确答错”和“无法安全判真”，并观察关键约束在回合推进中的稳定性。综合主结果可知，系统虽然能够稳定返回文本并完成判分流程，但不同策略在 `State` 与 `Causal` 两类上的差距仍然明显，说明长轮运行条件并不会因为“请求成功”而被自动解决。
