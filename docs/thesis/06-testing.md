# 06 Evaluation Setup
本章将重点阐述具体的评估方法与实验设置，为下一章的结果分析提供可靠依据。
## 6.1 Evaluation Strategy
为回应 RQ1-RQ3，本文采用分层评估策略，以“功能正确性—链路协同性—系统稳定性—异常可恢复性”四层为主线。功能测试关注单回合交互是否能够稳定输出叙事文本、状态更新与多模态资产；集成测试关注文本、图像、视频链路在异步条件下能否保持时序一致；稳定性测试关注长轮次交互下延迟增长、上下文膨胀与成功率变化；异常路径测试关注修复后系统在失败场景中的降级与恢复能力。

测试矩阵按“测试类别 × 覆盖目标 × 证据来源”组织，并将结构化运行日志与修复记录工件（`logs`、`fix_log`）作为主要证据源。矩阵结构如 Figure 6-1 所示，该图展示了“测试目标—证据来源”的映射关系。

```mermaid
flowchart LR
    subgraph Testing_Matrix ["Testing Objectives"]
        A["Functional Tests<br>(Narrative & State)"]
        B["Integration Tests<br>(Text-Image-Video Chain)"]
        C["Stability Tests<br>(Latency, Success, Context)"]
        D["Exception Path Tests<br>(Fallback & Recovery)"]
    end

    subgraph Scripts ["Execution Paths"]
        S1["Manual / Replay<br>(Interaction Loop)"]
        S2["Scripted Concurrency & Ablation<br>(runConcurrency.ts / runAblation.ts)"]
        S3["Regression Recheck Path<br>(runRegression.ts; issue cluster 5.3.x)"]
    end

    subgraph Evidence ["Evidence Artifacts"]
        E1["Unified Event Log<br>(unified_events.jsonl; trace, tokens, duration)"]
        E2["Concurrency & Ablation Results<br>(concurrency_results.csv / ablation_results.csv)"]
        E3["Regression & Fix Records<br>(regression_results.csv / fix_log records)"]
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
评估环境与第 5 章实现环境保持一致，以控制版本漂移对结果解释的干扰。以 Windows 开发环境、Next.js App Router 与 TypeScript 全栈链路为基础，测试输入来自真实交互回放与历史修复路径复现。数据层主要采用性能日志工件（如 `logs/run_logs/game_metrics.jsonl`）以及修复记录工件（`fix_log`）中的问题修复文档与验证记录。为保证可追溯性，评估阶段统一通过请求级追踪标识（`trace`/`request`/`session` 字段）串联关键请求，并在回放时对齐章节轮次与时间戳顺序。所有评估流程均以当前仓库可复核工件为基础，确保后续 Results 章节能够复现“数据来源—分析口径—结论边界”的完整链路。需要明确的是，本章聚焦仓库内可复现的运行环境。

作为测试证据链中的底层样例，请求级追踪字段（`traceId / requestId / sessionId`）直接决定了后续是否能够回溯请求、聚合测试结果并复核异常路径。

## 6.3 Hypotheses, Metrics, and Comparison Logic
本节采用“方法与预期”写法，不提前报告最终显著性结论。本文设定三条可检验假设，并与新版 RQ1–RQ3 一一对应：H1（闭环稳定性）验证系统在多轮交互中维持“文本生成—状态更新—多模态反馈”端到端闭环的能力；H2（上下文治理收益）验证动态记忆流方案相对于静态滑动窗口截断、轻量启发式检索与通用向量检索等简化策略，是否能够在长轮任务中带来可量化的效率与稳定性收益；H3（长期边界与语义保持）验证当交互轮次增长或异常路径被触发时，系统是否不仅在成本层保持可解释边界，也能在剧情连贯性与角色保持度层面维持基本稳定。三条假设共同服务于研究问题回答：H1 对应系统主链路是否稳定，H2 对应记忆治理是否产生相对收益，H3 对应长期运行下“成本-质量”双维边界是否清晰。

本文将核心观测量统一操作化定义如下，时延定义为请求或会话从发起到完成的耗时；在并发压测中采用尾部时延指标（`p95_ms`）表征风险暴露，在消融比较中报告集中趋势与离散程度指标（`mean_ms`、`median_ms`、`IQR`）。成功率统一定义为请求或任务达成比例，但按测试层级细分为并发成功率、长轮任务成功率与异常恢复成功率。对于并发压测，本文真正关心的是高并发条件下成功率是否保持、尾部时延是否失控，以及退避与重试策略是否出现级联恶化。请求完成节奏指标（`throughput_rps`）仍保留为描述性量，用于呈现在既定 API 配额、退避策略与脚本组织方式约束下的请求完成节奏，但不作为 H1 假设检验的核心因变量，也不被用于外推系统架构的绝对承载上限。对于长轮消融，本文将长轮边界解释建立在结构化语义评估指标（`coherence_score_1_5`、`persona_retention_score_1_5`）以及失败样本编码之上。为补足“成本与速度不等同于质量”的逻辑缺口，本文引入独立评审式语义评估（`LLM-as-a-Judge`）：在每个长轮消融样本完成正式生成后，由独立评审模型（当前实现为 `qwen-plus`）对候选输出进行附加评分；其中前者表征剧情连贯性，后者表征角色保持度。鲁棒收益则通过复发率与恢复成功率指标（`recurrence_rate`、`recovery_success_rate`）的变化进行操作化界定，用以描述修复后系统在异常条件下的收敛程度。

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Latency | 请求或会话从发起到完成的耗时；并发场景关注尾部时延（`p95_ms`），消融场景报告集中趋势与离散程度（`mean_ms`、`median_ms`、`IQR`） | 并发与消融结果工件（`concurrency_results.csv`、`ablation_results.csv`）以及统一事件日志工件（`unified_events.jsonl`） | 样本满足要求时做组间检验并报告置信区间，否则仅给描述统计 |
| Success rate | 请求达成或任务达成的比例，按并发、长轮任务、异常恢复三个层级分别解释 | 并发、消融与回归结果工件（`concurrency_results.csv`、`ablation_results.csv`、`regression_results.csv`） | 分子分母按测试活动分别定义，避免跨层级混用 |
| Throughput | 单位时间内完成请求数，对应请求完成节奏指标（`throughput_rps`）；用于描述既定 API 配额与退避脚本条件下的请求完成节奏 | 并发结果工件（`concurrency_results.csv`） | 仅作描述性呈现，不作为 H1 的核心因变量，也不外推到多模态全链路或本地环境绝对性能极值 |
| Semantic coherence | 独立评审式语义评分对剧情因果连续性、上下文承接质量的 1-5 分评价（当前评审模型为 `qwen-plus`） | 消融结果与评测摘要工件（`ablation_results.csv`、`summary_notes.md`） | 属于脚本化语义评估扩展，不替代人工黄金标准 |
| Persona retention | 独立评审式语义评分对角色设定、行为口吻与人设保持度的 1-5 分评价（当前评审模型为 `qwen-plus`） | 消融结果与评测摘要工件（`ablation_results.csv`、`summary_notes.md`） | 与连贯性分开报告，避免把语义质量压缩成单分数 |
| Failure-mode coding | 基于日志回放与协议化定性分析得到的失败样本类型归纳，用于解释语义边界与异常路径 | 统一事件日志与评测摘要工件（`unified_events.jsonl`、`summary_notes.md`） | 不作显著性检验，承担机制解释而非数值主指标 |
| Robustness gain | 修复后复发率下降与恢复成功率提升所体现的可靠性改进 | 回归结果与修复记录工件（`regression_results.csv`、`fix_log` records） | 既可按 issue 聚合，也可做整体趋势解释 |

验证方式采用保守统计策略：当样本量满足最小统计要求时，对组间差异采用显著性检验并报告置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。基于上述定义，本文进一步明确基线比较逻辑：并发压测用于观察文本主链路在高并发下的成功率保持、尾部时延变化以及退避/重试行为是否可控，而不是估计脱离 API 配额约束的理论吞吐上限；四组策略对照（Baseline A / Baseline B / Baseline C / Proposed）用于识别记忆治理策略收益。其中，静态最近窗口基线（Baseline A）不再被理解为“完全不处理历史”的稻草人版本，而应理解为一种缺少显式历史检索与重要性筛选的朴素截断策略：它主要依赖上下文窗口的硬约束保留最近历史，而不主动召回更早记忆。相应地，轻量启发式检索基线（Baseline B）表示“最近窗口 + 轻量启发式相关历史”，通用向量检索基线（Baseline C）表示“最近窗口 + 通用向量检索”，完整记忆流策略（Proposed）则用于检验“最近窗口 + 相关且重要的历史”是否能够在成本与语义之间形成更优权衡。问题簇回归复测用于判断异常路径的残留风险与恢复边界；统一事件日志工件（`unified_events.jsonl`）则承担请求级回溯与跨工件解释支撑。覆盖关系如 Figure 6-2 所示，该图对应的是“研究问题—假设—指标—数据源”的证据闭环。

```mermaid
flowchart TD
    RQ1["RQ1: End-to-end closed loop stability"] --> H1["H1: Stable Closed Loop"]
    RQ2["RQ2: Gain over simplified context baselines"] --> H2["H2: Context Governance Gain"]
    RQ3["RQ3: Boundary conditions under long interactions"] --> H3["H3: Cost-Quality Boundary"]
    
    H1 --> M1["Metrics:<br>Success rate, p95 latency,<br>retry/backoff behavior"]
    H2 --> M2["Metrics:<br>Mean/median latency,<br>success rate, coherence score"]
    H3 --> M3["Metrics:<br>Coherence score,<br>persona retention, failure-mode coding"]
    
    subgraph Data_Sources ["Concrete Data Sources"]
        S1["Concurrency Results & Interaction Logs<br>(concurrency_results.csv)"]
        S2["Ablation Results, Evaluation Notes,<br>and Unified Event Log<br>(ablation_results.csv / summary_notes.md / unified_events.jsonl)"]
        S3["Regression Results & Fix Records<br>(regression_results.csv / fix_log records)"]
    end
    
    M1 --> S1
    M2 --> S2
    M3 --> S2
```
*Figure 6-2. Coverage map linking research questions, hypotheses, metrics, and data sources, including independent semantic evaluation for H3.*

预期结果层面，H1 期望系统在既定轮次与负载条件下保持稳定闭环；H2 期望动态记忆流方案相较简化上下文策略呈现可观测收益；H3 期望系统在长轮次与异常条件下，不仅维持可解释的成本边界，也在剧情连贯性与角色保持度上维持基本稳定。

## 6.4 Execution Protocol and Scope Boundaries
实践评估分为两类执行路径。第一类是常规回放与脚本化压力测试：按真实会话顺序重放玩家输入，并通过仓库内的 Node/TypeScript 评测脚本执行并发压测与长轮消融，检查文本响应、多模态返回、回顾拼接与状态面板更新是否一致。这里采用定制脚本的原因，不在于替代通用压测工具，而在于当前评测对象需要同时携带动态输入、实验分组、统一日志标识与退避计数，并与统一事件日志工件及请求级追踪证据链保持一致。因此，本节中的并发压测应被理解为应用层主链路在高并发条件下的可控性观察，而不是脱离服务商配额约束的理论吞吐极限测量。相应地，长轮对照实验使用统一的长轮上下文构造脚本，在一致的最近窗口与历史召回预算下比较四组上下文治理策略，并在候选输出生成后追加独立语义评审。第二类是异常路径复现实验：针对第 5 章中的关键问题簇逐项触发并验证修复后行为，用于补充识别系统在异常路径下的工程边界。这两类路径分别对应“核心研究结果验证”和“补充性工程边界复核”两条评估路线。

在具体的评估执行中，所有的测试记录都包含了场景标识、输入摘要、日志索引和结果备注等关键信息。
在进行并发压力测试时，所有的请求都通过统一的接口发出。为了应对 API 限流（如 HTTP 429、5xx 错误），本文引入了指数退避机制：如果服务端返回了建议的等待时间（Retry-After），脚本会优先遵从；否则，就按照指数级增加等待时间后再重试。同时，为了避免脚本自身计时的误差，所有的时间指标都采用了高精度时钟进行记录。需要说明的是，吞吐量（RPS）在这里只是一个参考指标。本实验的核心关注点在于请求的成功率、长尾延迟以及重试情况。此外，考虑到本测试脚本运行在 Node.js 的事件循环机制下，本次评估主要反映的是应用层的实际工程表现，而非网络底层的极限基准测试。

为了排除‘测试脚本自身性能成为系统瓶颈’的干扰，本文先用该脚本对本地静态接口进行了基准校准。结果显示，脚本在本地接口的最大吞吐量可以达到约 5171 rps；相比之下，测试真实文本接口时的吞吐量仅为约 6.6 rps。同时，校准期间的内存占用和事件循环延迟均在极低范围内。这充分证明：本次并发测试的性能瓶颈主要受限于外部接口的延迟和限流策略，而非测试脚本自身的性能上限。 相关的重试和报错数据已统一记录，用于后续的系统承载能力分析。

对于长轮消融，本文引入了独立大模型作为独立评审式语义评估（LLM-as-a-Judge）。当前评审模型为独立千问模型（`qwen-plus`），通过兼容 OpenAI 接口的评测链路执行结构化评分；采用独立评审式语义评估（`LLM-as-a-Judge`）的依据在于，开放式叙事生成中，传统的自动化指标很难准确衡量文本语义的质量，而已有研究表明，强评审模型在多轮对话与开放式回答评测中可作为可扩展的人工偏好近似器，但也会受到提示词设计、输出位置与表述长度等因素影响[21]。基于这一前提，本文将其定位为一个可扩展的自动化参考信号。具体实施上，主测试模型负责生成候选输出，独立评审模型负责对该轮输出的剧情连贯性与角色保持度进行结构化评分，；评分过程采用低随机性设置（`temperature = 0`）、固定评分规则，并要求结构化输出包含连贯性分数、角色保持度分数与简要理由。需要强调的是，该评分仅作为辅助参考，最终的质量判定仍需结合系统日志与失败样本进行综合分析。本流程的目的在于建立一套客观、可追溯的测试链路，为第 7 章的结果分析提供数据支持，并为后续的系统优化与修复提供优先级依据。

本章设计的评估方案最终将产出三类实验数据：第一类是并发压测数据，用于验证系统在高负载下的成功率、退避机制及长尾延迟表现；第二类是上下文策略对比数据（含三组基线与本文提出的新方法），用于验证新方法在维持剧情连贯性上的实际收益；第三类是异常边界测试数据，用于观察系统在极端情况下的恢复能力。需要说明的是，第 7 章的核心结果分析将主要依赖前两类数据；第三类数据则主要用于后续讨论章节中，对系统局限性进行补充说明。