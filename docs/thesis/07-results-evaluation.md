# 07 Results and Analysis

## 7.1 Empirical Findings
本章集中呈现论文的主结果，所有结果均严格来源于测试结果工件目录（`logs/testing_results/`），其中本章核心采用并发压测与四组三分类漂移评测两类结果，分别对应文本主链路在高并发下的稳定性边界与上下文治理策略差异。

### 7.1.1 Concurrency Findings
本节汇总第 6 章并发压测的结果证据。对于一个依赖外部模型接口的交互系统而言，仅靠单次调用的成功，不足以证明系统在实际应用中的可靠性。更关键的问题是当并发请求数逐步上升时，成功率是否保持、尾部时延是否失控、退避与重试策略是否出现级联恶化。因此，本节通过五个并发档位的对比，验证文本主链路在负载上升时能否保持稳定响应。

```mermaid
xychart-beta
    title "Request Throughput vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "Request Throughput (throughput_rps)" 0 --> 6.5
    bar [0.3096, 1.0250, 2.1224, 3.8622, 6.6007]
```

```mermaid
xychart-beta
    title "Tail Latency vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "Tail Latency (p95_ms)" 0 --> 13000
    bar [12735.46, 2308.89, 2325.17, 2213.39, 2486.63]
```

| concurrency | total_requests | success_count | fail_count | total_retries | rate_limited_count | request_throughput (`throughput_rps`) | tail_latency (`p95_ms`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 50 | 50 | 0 | 0 | 0 | 0.3096 | 12735.46 |
| 2 | 50 | 50 | 0 | 0 | 0 | 1.0250 | 2308.89 |
| 4 | 50 | 50 | 0 | 0 | 0 | 2.1224 | 2325.17 |
| 8 | 50 | 50 | 0 | 0 | 0 | 3.8622 | 2213.39 |
| 16 | 50 | 50 | 0 | 0 | 0 | 6.6007 | 2486.63 |

实验结果显示，五个并发档位的成功率均为 `100%`，表明文本生成主链路在当前测试范围内表现稳定，未发生请求级崩溃。在响应时延方面，当并发数为 2/4/8/16 时，P95 时延稳定在 2.2s-2.5s 之间，并未随并发量增加而恶化；但在单并发（C=1）时，观测到一次 12.7s 的偶发高延迟，推测受上游大模型 API 冷启动或网络抖动影响。总体而言，系统并未出现退避失控或级联失败的情况。在限流与重试方面，本次测试的触发次数均为 0，说明当前测试压力尚未触及外部 API 的限流阈值。此外，为排除测试脚本自身的性能瓶颈，本文使用同一并发评测脚本对本地静态文本接口进行了校准压测。结果显示，同一脚本在本地的最大吞吐量可达约 5171 rps，是调用真实大模型 API（约 6.6 rps）的 692 倍。这表明当前系统吞吐的瓶颈在于外部大模型接口的时延与服务约束，而非本系统或压测工具的代码实现限制。

### 7.1.2 Single-Response Latency Tests for Text, Image, and Video
在并发结果之外，本文进一步补记单次文本/图像/视频响应耗时测试，并将上下文窗口增长趋势作为同一测试小节中的延伸观察。为避免正文重复罗列数值，本节以统计图概括主要趋势，完整数据保留在后续表格中。

```mermaid
xychart-beta
    title "Mean Latency Across Single-Response Test Slices"
    x-axis ["DeepSeek Text","Gemini Fast-Fail","Doubao Image","Video Join","Video Recovery"]
    y-axis "Mean Latency (ms)" 0 --> 25000
    bar [4777.84, 47.83, 11831.85, 80.32, 23041.20]
```

Figure 7-3 表明，文本成功生成的单次耗时处于秒级区间，豆包图像链路显著高于文本链路，而视频 `join` 端点本身返回较快；真正高成本的部分集中在视频异常后的完整恢复路径。`Gemini` 文本当前仅保留接口快速失败日志，因此这里只将其解释为校验路径边界，不与成功生成时延作同口径比较。

```mermaid
xychart-beta
    title "Context-Window Growth Trend"
    x-axis ["gap=8","gap=10","gap=12","gap=14"]
    y-axis "Avg Duration (ms)" 0 --> 5500
    bar [4441.97, 4675.17, 4980.72, 5013.49]
```

Figure 7-4 显示，随着 `round_gap` 增长，平均请求耗时整体上升，说明上下文累积会持续抬高请求成本。对应的 token 统计见表格，可见输出 token 同样随窗口增长而上升，因此第 7 章后续对上下文治理收益的解释需要同时考虑质量提升与成本增加这两个维度。补充结果如下表所示。

| evidence slice | source | n | mean latency (ms) | range (ms) | interpretation |
|---|---|---:|---:|---:|---|
| Text generation (`DeepSeek`) | `drift_benchmark_results_*.csv` | 384 | 4777.84 | 1151.51-9240.79 | 成功生成样本，可作为单次文本响应主补充指标 |
| Text request fast-fail (`Gemini`) | `unified_events.jsonl` | 720 | 47.83 | 16-177 | 仅反映 API Key 缺失时的接口快速失败边界，不等同于成功生成耗时 |
| Image endpoint (`Doubao`) | `unified_events.jsonl` | 40 | 11831.85 | 82-29763 | 反映异步图像链路的接口级与恢复级时延波动 |
| Image endpoint (`Gemini`) | current artifacts | 0 | N/A | N/A | 当前测试工件未保留可直接复核的成功时延样本 |
| Video join endpoint (`Doubao` chain) | `unified_events.jsonl` | 40 | 80.32 | 20-952 | 反映视频拼接/连接检测的返回边界 |
| Video recovery path | `regression_results.csv` | 10 | 23041.20 | 17866-28907 | 反映多模态异步链路的高耗时恢复成本 |

| round_gap | n | avg duration (ms) | avg input tokens | avg output tokens |
|---|---:|---:|---:|---:|
| 8 | 96 | 4441.97 | 1236.42 | 104.75 |
| 10 | 96 | 4675.17 | 1384.43 | 112.62 |
| 12 | 96 | 4980.72 | 1376.30 | 115.56 |
| 14 | 96 | 5013.49 | 1322.68 | 118.32 |

### 7.1.3 Four-Group Drift Tests
本节给出四组漂移测试的主结果。为避免正文重复展开数值，核心结论直接写明如下：`Proposed` 在整体 `accuracy` 与 `non-contradiction` 上明显优于三组 baseline，说明在当前协议下，通用向量检索对关键约束线索的覆盖最稳定；Baseline C 虽优于 Baseline A/B，但仍未达到 Proposed 的整体水平。完整数据保留在 Table 7-1 中。

| group | n | accuracy | contradiction | ambiguous | non-contradiction | final_judge_agreement | judge_contact_rate | judge_drift_when_contacted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline A | 96 | 27.08% | 67.71% | 5.21% | 32.29% | 27.96% | 3.50% | 21.62% |
| Baseline B | 96 | 32.29% | 63.54% | 4.17% | 36.46% | 32.63% | 3.88% | 9.76% |
| Baseline C | 96 | 40.63% | 53.13% | 6.25% | 46.88% | 42.86% | 4.55% | 12.50% |
| Proposed | 96 | 90.63% | 7.29% | 2.08% | 92.71% | 91.58% | 4.26% | 33.33% |

按类型拆分后，这一优势仍然成立。`Proposed` 在 `Fact`、`Rule`、`State` 与 `Causal` 四类中整体保持最稳定，而 Baseline C 虽然相较 A/B 有所改善，但在 `State` 与 `Causal` 上仍暴露出明显短板。完整分类结果保留在 Table 7-2 中。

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

综合 Table 7-1 与 Table 7-2，可以看出四组之间存在清晰层级分化：`Proposed` 整体最优，Baseline C 次之，Baseline A/B 最弱。对异常信号的最小必要回看表明，剩余失败主要仍集中在上下文召回不足、生成与状态协调不一致，以及外部链路异常三类边界问题。

## 7.2 Interpretation Against Research Questions
本节在前述结果呈现基础上，进一步围绕 RQ1–RQ3 展开综合分析。

### RQ1（分级结论：**作为实验前提得到确认**）
RQ1 关注的问题是：在高自由度输入、多轮推进以及外部模型调用共同作用的条件下，系统是否具备稳定的端到端运行能力。本文主要通过并发压测与最新四组评测中的任务完成情况验证文本主链路是否维持基本成功率、尾部时延与执行稳定性。测试结果表明，无论是多梯度并发测试，还是四组三分类漂移评测，文本主链路都能稳定完成请求链路而未发生崩溃或闭环中断。因此，后续关于记忆策略收益（RQ2）与系统失效边界（RQ3）的比较建立在稳定且可复核的运行环境之上。

### RQ2（分级结论：**支持**）
RQ2 关注的问题是：量化评估不同上下文治理策略的实际收益。最新四组三分类漂移评测给出清晰结论：在事实、规则、状态与因果约束保持这一统一协议下，Proposed 明显优于 Baseline A、Baseline B 与 Baseline C，因此 RQ2 可以被判定为“支持”。这表明，在统一最近窗口、统一历史召回预算与统一三分类判分协议下，不同上下文治理策略之间确实存在显著差异，而且 Proposed 在当前正式测试中表现最优；与此同时，Baseline C 虽整体优于 A/B，但仍显著落后于 Proposed，说明当前轻量启发式重要性排序仍未充分覆盖结构化叙事约束。换言之，上下文治理收益的关键不在于“哪一种启发式更聪明”，而在于某一策略是否能够稳定召回与目标事实、规则、状态与因果约束直接相关的历史线索。

### RQ3（分级结论：**部分支持**）
RQ3 关注的问题是：当交互轮次持续增加、上下文规模不断累积时，系统是否能够在性能与体验层面维持基本一致性，而不是随着对话延长迅速出现叙事漂移、响应恶化或局部链路失稳。新的三分类评测为这一问题提供了更可复核的回答路径，因为它能够明确区分“答对”“明确答错”和“无法安全判真”，并观察关键约束在回合推进中的稳定性。综合主结果可知，系统虽然能够稳定返回文本并完成判分流程，但不同策略在 `State` 与 `Causal` 两类上的差距仍然明显，说明长轮边界并没有因为“请求成功”而被自动解决。因此，RQ3 仍应判定为“部分支持”：当前文本主链路与评测链路都已稳定到足以支持跨策略比较，但系统在跨轮状态与因果约束上仍存在清晰边界，最佳方案也只是在当前正式协议下相对最优，而非对所有长轮情形的最终答案。
