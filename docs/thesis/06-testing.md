# 06 Evaluation Setup

## 6.1 Evaluation Strategy
本章不直接报告最终实证结果，而是说明后文结果章赖以成立的评估设置。为回应 RQ1-RQ3，本文采用分层评估策略，以“功能正确性—链路协同性—系统稳定性—异常可恢复性”四层为主线。功能测试关注单回合交互是否能够稳定输出叙事文本、状态更新与多模态资产；集成测试关注文本、图像、视频链路在异步条件下能否保持时序一致；稳定性测试关注长轮次交互下延迟增长、上下文膨胀与成功率变化；异常路径测试关注修复后系统在失败场景中的降级与恢复能力。该设计与第 5 章的实现问题簇一一对应，使后文结果能够直接回答“哪些机制有效、在何种边界下失效”。因此，本章的任务是界定“如何评估”，而不是提前给出“评估得到什么”。

测试矩阵按“测试类别 × 覆盖目标 × 证据来源”组织，并将 logs 与 fix_log 作为主要证据源。这里的 logs 与 fix_log 不只是结果归档容器，也记录了阶段性验证与问题修复的演进轨迹。矩阵结构如 Figure 6-1 所示，该图强调的是“测试目标—证据来源”的映射关系，而不是测试执行顺序图。

```mermaid
flowchart LR
    subgraph Testing_Matrix ["Testing Objectives"]
        A["Functional Tests<br>(Narrative & State)"]
        B["Integration Tests<br>(Text-Image-Video Chain)"]
        C["Stability Tests<br>(Latency, Success, Context)"]
        D["Exception Path Tests<br>(Fallback & Recovery)"]
    end

    subgraph Scripts ["Execution Engines"]
        S1["Manual / Replay<br>(Interaction Loop)"]
        S2["runConcurrency.ts<br>runAblation.ts"]
        S3["runRegression.ts<br>(Issue IDs: 5.3.x)"]
    end

    subgraph Evidence ["Evidence Artifacts (logs/testing_results)"]
        E1["unified_events.jsonl<br>(Trace, Tokens, Duration)"]
        E2["concurrency_results.csv<br>ablation_results.csv"]
        E3["regression_results.csv<br>fix_log documents"]
    end

    A --> S1
    B --> S1
    C --> S2
    D --> S3

    S1 --> E1
    S2 --> E2
    S3 --> E3
    S2 -.->|"Unified Logging"| E1
    S3 -.->|"Unified Logging"| E1
```
*Figure 6-1. Testing matrix and evidence mapping for functional, integration, stability, and exception-path evaluation.*

## 6.2 Evaluation Environment and Evidence Sources
评估环境与第 5 章实现环境保持一致，以控制版本漂移对结果解释的干扰。运行基座为 Windows 开发环境 + Next.js App Router + TypeScript 全栈链路，测试输入来自真实交互回放与历史修复路径复现。数据层主要采用 `logs/run_logs/game_metrics.jsonl` 中的 API 性能记录，以及 fix_log 中的问题修复文档与验证记录。为保证可追溯性，评估阶段统一通过 trace/request/session 字段串联关键请求，并在回放时对齐章节轮次与时间戳顺序。

本章不额外引入新的外部压测平台或独立实验集群，避免方法章与实现章口径不一致。所有评估流程均以当前仓库可复核工件为基础，确保后续 Results 章节能够复现“数据来源—分析口径—结论边界”的完整链路。需要明确的是，本章聚焦仓库内可复现的运行环境，不把部署后 Web 或 EXE 环境验证纳入正式评估范围；该路线保留为后续工作的独立验证任务。

作为测试证据链中的底层样例，结构化日志字段直接决定了后续是否能够按 `traceId / requestId / sessionId` 回溯请求、聚合测试结果并复核异常路径。因此，本章补充一个日志样例截图，用于说明证据并非抽象概念，而是落在可检索、可比对、可审计的具体字段上。日志证据样例如 Figure 6-3 所示。

![Figure 6-3 Logging Evidence Sample](../ppt规划/assets/fig-7-3-logging-evidence-sample.png)
*Figure 6-3. Structured logging sample with traceable fields used for testing evidence collection and audit.*

## 6.3 Hypotheses, Metrics, and Comparison Logic
本节采用“方法与预期”写法，不提前报告最终显著性结论。本文设定三条可检验假设，并与新版 RQ1–RQ3 一一对应：H1（闭环稳定性）验证系统在多轮交互中维持“文本生成—状态更新—多模态反馈”端到端闭环的能力；H2（上下文治理收益）验证动态记忆流方案相对于静态滑动窗口截断、轻量启发式检索与通用向量检索等简化策略，是否能够在长轮任务中带来可量化的效率与稳定性收益；H3（长期边界与语义保持）验证当交互轮次增长或异常路径被触发时，系统是否不仅在成本层保持可解释边界，也能在剧情连贯性与角色保持度层面维持基本稳定。三条假设共同服务于研究问题回答：H1 对应系统主链路是否稳定，H2 对应记忆治理是否产生相对收益，H3 对应长期运行下“成本-质量”双维边界是否清晰。

为避免指标停留在名称层面，本文将核心观测量统一操作化定义如下。时延定义为请求或会话从发起到完成的耗时；在并发压测中采用 `p95_ms` 表征尾部时延，在消融比较中报告 `mean_ms`、`median_ms` 与 `IQR` 描述集中趋势和离散程度。成功率统一定义为请求或任务达成比例，但按测试层级细分为并发成功率、长轮任务成功率与异常恢复成功率。吞吐定义为单位时间内完成请求数，对应并发压测中的 `throughput_rps`；需要指出的是，本研究测得的吞吐上限主要反映外部基础模型提供商 API 配额、退避策略与当前工程脚本组织方式共同作用下的承载能力，而不等价于本地运行环境的绝对性能极值。上下文衰减在本研究中不再单独承担语义质量证明责任，而被降格为启发式失稳信号，以长轮样本中的 `drift_rate` 或章节推进连续性失稳比例加以表征。为补足“成本与速度不等同于质量”的逻辑缺口，本文新增 `LLM-as-a-Judge` 语义评估：在每个长轮消融样本完成正式生成后，引入独立千问模型 `qwen-plus` 作为裁判，对该轮候选输出进行附加评分；其中 `coherence_score_1_5` 表示独立 judge 对剧情连贯性的 1-5 分评价，`persona_retention_score_1_5` 表示对角色人设保持度的 1-5 分评价。鲁棒收益则通过 `recurrence_rate` 的下降与 `recovery_success_rate` 的提升进行操作化界定，用以描述修复后系统在异常条件下的收敛程度。

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Latency | 请求或会话从发起到完成的耗时；并发场景关注 `p95_ms`，消融场景报告 `mean_ms`、`median_ms` 与 `IQR` | `concurrency_results.csv`、`ablation_results.csv`、`unified_events.jsonl` | 样本满足要求时做组间检验并报告置信区间，否则仅给描述统计 |
| Success rate | 请求达成或任务达成的比例，按并发、长轮任务、异常恢复三个层级分别解释 | `concurrency_results.csv`、`ablation_results.csv`、`regression_results.csv` | 分子分母按测试活动分别定义，避免跨层级混用 |
| Throughput | 单位时间内完成请求数，对应 `throughput_rps`；其上限主要受外部 API 配额、退避策略与工程脚本组织方式约束 | `concurrency_results.csv` | 逐并发档比较，不外推到多模态全链路或本地环境绝对性能极值 |
| Context drift / decay | 长轮任务中出现明显叙事漂移或连续性失稳的比例，以 `drift_rate` 等启发式失稳信号表征 | `ablation_results.csv`、`unified_events.jsonl` | 主要用于提示异常趋势，不单独替代语义质量判断 |
| Semantic coherence | 独立千问 `qwen-plus` judge 对剧情因果连续性、上下文承接质量的 1-5 分评价 | `ablation_results.csv`、`summary_notes.md` | 属于脚本化语义评估扩展，不替代人工黄金标准 |
| Persona retention | 独立千问 `qwen-plus` judge 对角色设定、行为口吻与人设保持度的 1-5 分评价 | `ablation_results.csv`、`summary_notes.md` | 与连贯性分开报告，避免把语义质量压缩成单分数 |
| Robustness gain | 修复后复发率下降与恢复成功率提升所体现的可靠性改进 | `regression_results.csv`、`fix_log` documents | 既可按 issue 聚合，也可做整体趋势解释 |

验证方式采用保守统计策略：当样本量满足最小统计要求时，对组间差异采用显著性检验并报告置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。基于上述定义，本文进一步明确 baseline 比较逻辑：并发压测用于观察主链路承载性，A/B/C/Proposed 对照用于识别记忆治理策略收益。其中，Baseline A 不再被理解为“完全不处理历史”的稻草人版本，而应理解为一种缺少显式历史检索与重要性筛选的朴素最近窗口/静态截断策略：它主要依赖上下文窗口的硬约束保留最近历史，而不主动召回更早记忆。相应地，Baseline B 表示“最近窗口 + 轻量启发式相关历史”，Baseline C 表示“最近窗口 + 通用 embedding-based retrieval”，Proposed 则用于检验“最近窗口 + 相关且重要的历史”是否能够在成本与语义之间形成更优权衡。问题簇回归复测用于判断异常路径的残留风险与恢复边界；`unified_events.jsonl` 则承担 trace 级回溯与跨工件解释支撑。覆盖关系如 Figure 6-2 所示，该图对应的是“研究问题—假设—指标—数据源”的证据闭环。

```mermaid
flowchart TD
    RQ1["RQ1: End-to-end closed loop stability"] --> H1["H1: Stable Closed Loop"]
    RQ2["RQ2: Gain over simplified context baselines"] --> H2["H2: Context Governance Gain"]
    RQ3["RQ3: Boundary conditions under long interactions"] --> H3["H3: Cost-Quality Boundary"]
    
    H1 --> M1["Metrics:<br>Success rate, p95 latency, throughput"]
    H2 --> M2["Metrics:<br>Mean/median latency, success rate, drift rate"]
    H3 --> M3["Metrics:<br>Coherence score, persona retention, drift rate"]
    
    subgraph Data_Sources ["Concrete Data Sources (Artifacts)"]
        S1["concurrency_results.csv<br>& Interaction Logs"]
        S2["ablation_results.csv<br>summary_notes.md<br>& unified_events.jsonl"]
        S3["regression_results.csv<br>& fix_log documents"]
    end
    
    M1 --> S1
    M2 --> S2
    M3 --> S2
```
*Figure 6-2. Coverage map linking research questions, hypotheses, metrics, and data sources, including judge-based semantic evaluation for H3.*

预期结果层面，H1 期望系统在既定轮次与负载条件下保持稳定闭环；H2 期望动态记忆流方案相较简化上下文策略呈现可观测收益；H3 期望系统在长轮次与异常条件下，不仅维持可解释的成本边界，也在剧情连贯性与角色保持度上维持基本稳定。以上均作为结果章的待验证目标，而非本章最终结论；这些假设既对应研究问题，也服务于原型成熟度判断。

## 6.4 Execution Protocol and Scope Boundaries
实践评估分为两类执行路径。第一类是常规回放与脚本化压力测试：按真实会话顺序重放玩家输入，并通过仓库内 Node/TypeScript 测试脚本执行并发压测与长轮消融，检查文本响应、图像返回、视频任务轮询、回顾拼接与状态面板更新是否一致。这里的并发压测并未依赖 Artillery、JMeter 或 K6，而是由 `runConcurrency.ts` 以多个异步 worker 配合 `Promise.all` 发起文本请求。采用自建脚本的主要原因，不是为了替代成熟压测工具，而是因为本文并发测试并非静态 URL 探测：每次请求都需要携带动态构造的文本 payload、实验分组字段、统一日志标识与退避计数，并与 `unified_events.jsonl`、`trace/request/session` 级证据链保持一致。相较之下，当前论文工件所需的长轮状态上下文、错误分类与统一落盘格式，更适合由定制的 Node/TypeScript 脚本维护。长轮对照实验则由 `runAblation.ts` 统一构造 40 轮上下文，并在相同最近窗口与 Top-5 召回规模下比较 Baseline A、Baseline B、Baseline C 与 Proposed 四组策略，再在得到候选输出后追加一轮 `LLM-as-a-Judge` 语义评分。第二类是异常路径复现实验：针对第 5 章中的关键问题簇逐项触发并验证修复后行为，用于补充识别系统在异常路径下的工程边界。这两类路径分别对应“核心研究结果验证”和“补充性工程边界复核”两条评估路线。

执行过程中，评估记录统一包含测试场景标识、输入摘要、触发路径、日志索引、判定结果与备注。对于并发压测，当前脚本通过 `callTextEndpoint()` 发起请求，并对 HTTP 429、5xx 与网络错误执行指数退避；若服务端返回 `Retry-After`，则优先采用服务端建议等待时间，否则按指数增长的 backoff 等待后重试。为降低脚本自身计时抖动对结果解释的干扰，请求级时延与总耗时统一基于单调高精度时钟 `performance.now()` 记录，从而形成 `p50/p95/p99/avg` 与 `throughput_rps` 工件。与此同时，本文也明确承认该方法边界：当前脚本仍运行在 Node/JavaScript 事件循环中，其结果应解释为“在统一 payload、统一退避与统一日志落盘约束下的应用层工程表现”，而不是 TCP 层极限基准测试。由此得到的 `retry_count` 与错误类型会继续写入 `unified_events.jsonl`，并作为工程性承载表现的一部分加以解释。

对于长轮消融，现有 `drift_flag` 仍保留，但仅作为启发式失稳信号；语义层判断则改由独立千问模型 `qwen-plus` 通过 DashScope OpenAI-compatible API 执行结构化 judge 评分，主测试模型负责生成候选输出，独立 judge 负责对该轮输出的剧情连贯性与角色保持度打分，以避免“Token 更少/时延更低”被误读为“叙事质量更高”。为降低 judge 自身随机性，评分脚本将 Temperature 固定为 `0`，并将 Prompt 拆分为 system/user 两部分：system prompt 要求模型仅输出 JSON 对象，字段固定为 `coherence_score_1_5`、`persona_retention_score_1_5` 与 `rationale`，同时给出明确的 1-5 分锚点，例如 1 分表示存在致命事实冲突、严重剧情断裂或明显人设失真，3 分表示基本可理解但仍有承接不足或局部偏移，5 分表示因果连续、上下文承接自然且角色设定与行为高度一致；user prompt 提供最近上下文、候选输出以及两个评分任务。该流程的目标不是追求一次性全量结论，而是在不超出现有证据的前提下形成可复核测试链路，并为第 7 章结果分析提供可追踪输入。评估的另一项作用，是为后续修复优先级排序提供依据，而不仅仅是记录通过或失败。

本章所界定的评估范围最终由三类真实工件承接：并发压测工件用于回答主链路稳定性问题，A/B/C/Proposed 对照工件用于回答上下文治理策略收益与语义保持问题，异常路径复现实验工件则用于补充解释长期运行边界与异常恢复路径的收敛状态。需要特别说明的是，第 7 章的核心实证结果仅以前两类工件为主；第三类工件主要服务于评估边界说明与后续讨论章中的局限性解释。本章的收束原则是：只给出评估设计、证据来源和解释前提，不提前把结果性判断分散写入设置章，从而保持“设置”与“结果”之间的清晰边界。
