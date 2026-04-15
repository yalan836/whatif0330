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

Figure 7-1 显示，文本成功生成的单次耗时处于秒级区间，豆包图像链路明显高于文本链路，而视频 `join` 端点本身返回较快；真正高成本的部分集中在视频异常后的完整恢复路径。

```mermaid
xychart-beta
    title "Context-Window Growth Trend"
    x-axis ["gap=8","gap=10","gap=12","gap=14"]
    y-axis "Avg Duration (ms)" 0 --> 5500
    bar [4441.97, 4675.17, 4980.72, 5013.49]
```

*Figure 7-2. Context-window growth trend under increasing round gaps.*

Figure 7-2 显示，在当前 `round_gap=8-14` 的测试范围内，随着 `round_gap` 增长，平均请求耗时整体上升，说明上下文累积会持续抬高请求成本。对应的 token 统计见表格，可见输出 token 同样随窗口增长而上升，因此第 7 章后续对上下文检索与裁剪机制收益的解释需要同时考虑质量提升与成本增加这两个维度。补充结果如下表所示，且仅纳入当前工件中保留可复核时延样本的链路。

*Table 7-1. Single-response latency evidence across text, image, and video slices.*

| evidence slice | source | n | mean latency (ms) | range (ms) | interpretation |
|---|---|---:|---:|---:|---|
| Text generation (`DeepSeek`) | `drift_benchmark_results_*.csv` | 384 | 4777.84 | 1151.51-9240.79 | 成功生成样本，可作为单次文本响应主补充指标 |
| Image endpoint (`Doubao`) | `unified_events.jsonl` | 40 | 11831.85 | 82-29763 | 反映异步图像链路的接口级与恢复级时延波动 |
| Video join endpoint (`Doubao` chain) | `unified_events.jsonl` | 40 | 80.32 | 20-952 | 反映视频拼接/连接检测的返回边界 |
| Video recovery path | `regression_results.csv` | 10 | 23041.20 | 17866-28907 | 反映多模态异步链路的高耗时恢复成本 |

*Table 7-2. Context growth trend within the tested round-gap range by latency and token usage.*

| round_gap | n | avg duration (ms) | avg input tokens | avg output tokens |
|---|---:|---:|---:|---:|
| 8 | 96 | 4441.97 | 1236.42 | 104.75 |
| 10 | 96 | 4675.17 | 1384.43 | 112.62 |
| 12 | 96 | 4980.72 | 1376.30 | 115.56 |
| 14 | 96 | 5013.49 | 1322.68 | 118.32 |

### 7.1.2 Four-Group Drift Tests
四组三分类漂移评测将“事实保持、规则遵循、状态一致性与跨轮因果延续”作为主评测对象。四组分别为：Baseline A 表示静态最近窗口截断，Baseline B 表示轻量启发式检索，Baseline C 表示通用向量检索，Proposed 表示基于 token overlap、线性 recency 与角色权重组合排序的启发式动态记忆流。该命名用于统一后文结果与讨论。这里需要再次强调，第 7 章结果建立在第 6 章定义的共享用户脚本、自适应闭环协议之上：四组共享同一 seed turn、同一后续 user prompts 与同一 final query，但不采用 teacher forcing，因此各组在中间轮会依据自身历史自然分岔。

在当前正式结果中，Proposed 在整体 accuracy 与 non-contradiction 上数值最高，这为如下判断提供了初步实证支撑：在当前共享用户脚本与统一判分协议下，本文提出的启发式动态记忆流更有利于把关键约束线索保留在有限预算内；Baseline C 作为通用向量检索对照组，并未达到 Proposed 的整体水平。这里需要先说明方法边界：本文中的 Proposed 并不是 embedding retrieval，而是把 token overlap、线性 recency 与角色权重组合为统一排序分数，再在固定预算下回注候选历史；相对地，Baseline C 才是将最终追问与历史整条消息分别编码后，按向量相似度召回固定上限候选，再与最近窗口共同送入文本模型的通用 embedding-based retrieval 方案。

![Figure 7-3. Four-group drift benchmark overall results.](images/fig-7-3-four-group-drift-overall.svg)

*Figure 7-3. Four-group drift benchmark overall results.*

Figure 7-3 以可视化方式汇总了四组在整体 `accuracy` 与 `non-contradiction` 上的差异。为避免正文被大表打断，完整数值结果移至 Appendix E 的 Table E-1。

按类型拆分后，这一差异仍然成立。`Fact` 主要反映离散叙事实体是否被记住，`Rule` 检验行为边界是否被遵守，`State` 关注运行时世界状态是否被持续跟踪，`Causal` 则检验系统能否跨轮保持“事件为何发生”的解释链。`Proposed` 在四类中整体保持最稳定，而 Baseline C 作为 embedding 对照组在 `State` 与 `Causal` 上仍暴露出明显短板。

![Figure 7-4. Four-group drift benchmark accuracy by fact type.](images/fig-7-4-four-group-drift-by-type.svg)

*Figure 7-4. Four-group drift benchmark accuracy by fact type.*

Figure 7-4 进一步显示，这一优势并非集中于单一维度，而是在 `Fact / Rule / State / Causal` 四类保持任务中均可观察到。尤其是在 `Rule` 与 `State` 两类上，Proposed 分别取得了较高的正确率。完整分类结果表见 Appendix E。

不过，这一结果也不宜被过度解读为“本文已经普遍解决了所有长程约束保持问题”。更谨慎的解释是：在当前 benchmark 中，Proposed 的优势主要来自它把当前输入的词面线索、近期上下文位置以及不同角色消息的重要性同时纳入排序过程，因此更容易把与当前约束直接相关、且在生成时真正有执行价值的历史证据放到有限预算内。其一，目标规则或状态通常带有明确的实体名、动作词和约束表述，token overlap 能直接捕捉这种局部匹配；其二，线性 recency 使系统在长对话中仍优先关注较新的状态更新，降低被过早历史覆盖当前状态的风险；其三，角色权重使排序过程更偏向对后续生成更关键的用户输入与 assistant 历史，从而减少无关文本挤占预算。

与此同时，Baseline C 的结果也提供了一个有价值的对照边界。本文中的 Baseline C 属于通用 embedding-based retrieval：它按整条历史消息做编码与相似度排序，并未引入 metadata tagging、事实级 chunking 或专门面向规则极性和状态值的判别层。因此，它在开放语义召回上具有直观优势，但未必能稳定把“对当前生成最关键的结构化证据”排到足够靠前的位置。尤其当关键约束表现为离散状态、局部条件或跨轮因果链时，单纯依赖语义相似度的整轮召回更容易引入看似相关、却不具最高执行优先级的历史片段。

此外，本文最终得分采用“程序化规则匹配优先、独立 Judge 语义纠偏补充”的组合口径，因此较高分数通常意味着模型在拿到被召回证据后，能够在语义层面保持原有约束，而不一定等同于对标准答案的逐字重现。综合 Figure 7-3、Figure 7-4 以及 Appendix E 中的完整数值表，可以看出四组在当前协议下呈现相对稳定的数值分层：Proposed 最高，Baseline C 与 Baseline A/B 较弱。因而，这里的比较结论应被理解为“在共享起点、共享用户脚本、统一预算、整轮消息召回单元与统一 rubric 下的相对结果”，而不是对所有互动叙事场景都成立的普遍排序。对异常信号的最小必要回看提示，剩余失败主要仍集中在上下文召回不足、开放式生成答复与结构化约束错位，以及外部链路异常三类来源；其中特别是 Baseline C 的解释边界，以及 Proposed 在复杂状态与因果约束上的剩余失分，将在第 8 章进一步讨论。

## 7.2 Interpretation Against Research Questions
本节在前述结果呈现基础上，进一步围绕 RQ1–RQ3 展开综合分析。

RQ1 关注的问题是：在高自由度输入、多轮推进以及外部模型调用共同作用的条件下，系统是否具备可解释的端到端运行能力。结合单请求时延、上下文窗口增长趋势、异常恢复路径与四组三分类评测中的任务完成情况，本文认为当前证据可以支持一个较保守的回答：文本主链路已经具备基本的请求级可运行性，且其成本变化与异常路径具有可追踪性；但多模态链路的恢复代价、异步回填错位与跨模态协调问题仍然存在，因此 RQ1 更适合被回答为“文本主链路已初步满足可解释运行要求，而完整多模态闭环仍保留工程边界”。

RQ2 关注的问题是：量化评估不同上下文检索与裁剪机制的实际收益。最新四组三分类漂移评测给出相对清晰的结果：在事实、规则、状态与因果约束保持这一统一协议下，不同机制之间呈现可观测差异，其中 Proposed 的整体表现相对最好，Baseline C 与 Baseline A/B 相对较弱。因此，RQ2 可以被回答为“在当前统一预算、共享用户脚本与统一三分类判分协议下，不同检索与裁剪机制确实会改变结构化约束保持结果，而本文提出的启发式动态记忆流提供了当前测试范围内相对更优的一组结果”。这一回答仍应限定在现有 benchmark 条件之内，而不被上升为对所有互动叙事场景的一般性结论。

RQ3 关注的问题是：当交互轮次持续增加、上下文规模不断累积时，系统在 token 成本、请求时延、超时后的恢复与关键约束保持之间呈现何种运行条件与失败边界。对这一问题，本文只能给出一个范围受限的回答。就当前证据而言，Table 7-2 仅覆盖 `round_gap=8/10/12/14`，异常恢复证据也主要来自接口级回归与请求级日志，因此 RQ3 更适合被理解为对中等轮次范围内工程边界的初步考察，而非对 `20`、`30` 轮以上长期行为的充分验证。在已测试范围内，随着 `round_gap` 增长，`duration_ms` 与 token 开销总体上升，文本主链路仍能返回结果并完成判分流程；但不同策略在 `State` 与 `Causal` 两类上的差距仍然明显，这说明“请求成功”并不自动等同于“关键约束保持”。与此同时，当前工件尚未对异步回填导致的状态同步失配给出独立的定量指标，因此本文对 RQ3 的回答应收束为：现有架构在中等轮次范围内展示了可观察的成本增长规律与请求级恢复能力，但跨模态状态同步失配的失败定义与更长时间跨度下的运行边界，仍需在后续工作中继续验证。
