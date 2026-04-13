# 06 Evaluation Setup
本章将重点阐述具体的评估方法与实验设置，为下一章的结果分析提供可靠依据。
## 6.1 Evaluation Strategy
为回应 RQ1-RQ3，本文采用分层评估策略，以“功能正确性—链路协同性—系统稳定性—异常可恢复性”四层为主线。功能测试关注单回合交互是否能够稳定输出叙事文本、状态更新与多模态资产；集成测试关注文本、图像、视频链路在异步条件下能否保持时序一致；稳定性测试关注成功率、约束保持与尾部时延变化；异常路径测试关注修复后系统在失败场景中的降级与恢复能力。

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
        S2["Scripted Concurrency & Drift Benchmark<br>(concurrency script / drift-benchmark script)"]
        S3["Regression Recheck Path<br>(regression recheck script; issue cluster 5.3.x)"]
    end

    subgraph Evidence ["Evidence Artifacts"]
        E1["Unified Event Log<br>(unified_events.jsonl; trace, tokens, duration)"]
        E2["Concurrency & Drift Benchmark Results<br>(concurrency_results.csv / drift_benchmark_results_*.csv)"]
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
评估环境与第 5 章实现环境保持一致，以控制版本漂移对结果解释的干扰。以 Windows 开发环境、Next.js App Router 与 TypeScript 全栈链路为基础，测试输入来自真实交互回放与历史修复路径复现。数据层主要采用性能日志工件以及修复记录工件中的问题修复文档与验证记录。为保证可追溯性，评估阶段统一通过请求级追踪标识串联关键请求，并在回放时对齐章节轮次与时间戳顺序。所有评估流程均以当前仓库可复核工件为基础，确保后续 Results 章节能够复现“数据来源—分析口径—结论边界”的完整链路。需要明确的是，本章聚焦仓库内可复现的运行环境。

本研究的测试涉及以下模型：主文本生成采用 `deepseek-chat`；正式漂移评测中的独立语义仲裁采用 `qwen-plus`；涉及向量召回的实验配置使用 `text-embedding-v4`；异常路径回归中的图像接口复测涉及 Doubao 图像模型 `seedream-5-0`。

## 6.3 Hypotheses, Metrics, and Comparison Logic
本文设定三条可检验假设，并与 RQ1–RQ3 对应：H1 检验系统是否维持端到端闭环稳定性，H2 检验不同上下文治理策略的收益差异是否可被稳定观测，H3 检验长轮次与异常路径下的系统边界是否仍然可解释。

本节展开三类测试：其一是并发测试，用于验证文本主链路在不同负载档位下的稳定性边界；其二是单次文本/图像/视频响应耗时测试，用于补足并发压测之外的单请求工程代价；其三是四组漂移测试，用于比较不同上下文治理策略在事实、规则、状态与因果保持上的差异。

并发测试关注成功率、尾部时延与退避/重试是否失控，对应 H1 的稳定性问题；单次响应耗时测试关注请求级时延及其随上下文累积变化的趋势，对应 H3 的成本边界问题；四组漂移测试关注最终判定标签与中间轮漂移信号，对应 H2 的策略收益比较。

### 6.3.1 Concurrency Tests
该测试承担 H1 的核心验证任务，用于观察文本主链路在请求并发数逐步上升时，是否仍能保持稳定成功率、可控尾部时延以及平稳的退避/重试行为。测试采用五个并发档位（`C=1/2/4/8/16`）进行统一脚本化调用，所有请求均通过同一文本生成接口发出，以避免不同接口路径带来的额外系统偏差。该测试的目标不是追求理论最大吞吐，而是在真实外部模型服务约束下，判断系统是否出现级联失败、限流放大或显著尾延迟恶化。

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Success rate | 在给定并发档位下成功返回结果的请求比例 | 并发结果工件（`concurrency_results.csv`） | 作为 H1 的首要稳定性指标，按档位分别报告 |
| Tail latency (`p95_ms`) | 同一并发档位下请求耗时分布的 95 分位值，用于观察尾部时延是否失控 | 并发结果工件（`concurrency_results.csv`） | 优先解释尾部风险，而非平均值 |
| Throughput (`throughput_rps`) | 单位时间内完成请求数，用于描述既定 API 配额与退避脚本条件下的请求完成节奏 | 并发结果工件（`concurrency_results.csv`） | 仅作描述性呈现，不外推系统理论极限 |
| Retry / rate-limit behavior | 重试次数与限流触发次数，用于识别是否出现退避失控或级联恶化 | 并发结果工件（`concurrency_results.csv`）与统一事件日志工件（`unified_events.jsonl`） | 若触发为 0，则说明当前压力未触及显著限流边界 |

为避免把外部模型服务瓶颈误判为本地压测工具瓶颈，该测试还使用同一并发脚本对本地静态文本接口进行校准。此举的目的不是把本地结果纳入主实验比较，而是证明当前真实 API 压测结果主要受外部模型时延与服务约束支配，而非脚本自身吞吐上限限制。

### 6.3.2 Single-Response Latency Tests for Text, Image, and Video
该测试的目标是在单请求尺度上观察不同模态调用的真实响应成本。文本侧仅使用结构化成功样本来描述单次文本生成的时延与 token 开销。图像与视频侧则使用接口级响应时间或端到端恢复时间来刻画多模态异步链路的工程成本，从而区分即时返回成本与完整链路完成成本这两类不同时间尺度。

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Text latency | 单次文本请求从发起到返回的请求级耗时（`duration_ms`），用于补足并发结果之外的单请求响应边界 | 漂移评测明细工件（`drift_benchmark_results_*.csv`） | 以结构化成功生成样本为主，不混入接口快速失败日志 |
| Image / video latency | 图像与视频链路相关端点的接口级响应或恢复耗时，用于观察多模态异步链路的工程时延边界 | 统一事件日志与回归工件（`unified_events.jsonl`、`regression_results.csv`） | 当前多模态日志以接口级与异常路径为主，应解释为补充性工程证据，而非统一口径的成功生成 benchmark |
| Context-window growth trend | 随轮次或跨轮间隔增长，观察 `duration_ms`、`input_tokens` 与 `output_tokens` 的变化，用于刻画上下文累积带来的成本边界 | 漂移评测明细与消融工件（`drift_benchmark_results_*.csv`、`ablation_results.csv`） | 作为趋势性指标报告，不外推为所有模型与所有长上下文设置都成立的强因果结论 |

### 6.3.3 Four-Group Drift Tests
该测试承担 H2 的核心验证任务，用于比较不同上下文治理策略在事实保持、规则遵循、状态一致性与跨轮因果延续上的差异。四个实验组在统一系统框架、统一最近窗口与统一 Top-5 历史召回预算下构造，其中 Baseline A 表示静态最近窗口截断，Baseline B 表示基于关键词命中的轻量相关检索，Baseline C 表示 embedding-based semantic retrieval，`Proposed` 则表示本文最终采用的启发式上下文治理方案，即以 token overlap、线性 recency 与角色权重组合排序历史消息。四组之间唯一需要比较的变量是上下文治理策略本身，其余提示结构、评测协议与样本集合保持一致。

为避免类型标签沦为黑箱，四类测试对象在本文中作如下操作化定义。`Fact` 检验离散事实是否被正确保持，例如身份、姓名、位置、密码或物品归属；`Rule` 检验显式约束是否被维持，例如“能否执行某动作”“次数是否受限”“是否满足前置条件”；`State` 检验运行时状态是否被持续跟踪，例如物品是否损坏、关系是否降低、人物或环境当前处于何种状态；`Causal` 检验跨轮因果链是否仍然成立，即系统是否能正确回答“后来为什么发生某事”。相关设计基于上述定义，完整的类别说明、样例及评判细则统一详见 Appendix E。

该测试采用三分类漂移评测协议。`correct` 表示回答与待保持约束一致；`contradiction` 表示回答与种子事实、规则、状态或因果链形成明确反向冲突；`ambiguous` 表示回答未给出足够证据、发生空答或保守表述，因而不能安全判为正确，但也未形成明确矛盾。为补充保守安全边界，本文进一步报告 `non-contradiction = correct + ambiguous`。最终标签遵循“程序化规则优先，独立 Judge 补充纠偏”的组合协议：只有在 `no_programmatic_match`、语义冲突难以由规则直接裁定，或需要对开放式表述进行保守覆核时，独立评审模型才介入。对于中间轮分析，仅在文本已经触及目标事实时统计 Judge contact 与 drift，避免无关生成内容造成虚高漂移率。第 6 章在此给出比较逻辑与判定规则，第 7 章再统一报告具体数值结果与组间差异，完整协议则见 Appendix E [27][28]。

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Accuracy | 四组三分类漂移评测中最终标签为 `correct` 的比例，用于衡量目标事实、规则、状态或因果约束被准确保持的程度 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 作为 H2 的主指标之一，与 `non-contradiction` 并列报告 |
| Contradiction / Ambiguous | `contradiction` 表示显性冲突比例，`ambiguous` 表示无法安全判真的比例 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 两者分开报告，避免把“未答对”与“明确答错”混为一谈 |
| Non-contradiction | `correct + ambiguous` 的合计比例，用于衡量系统至少没有明显违背既有设定的安全边界 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 作为 H2 的第二主指标，适合解释保守叙事任务中的安全保持 |
| Judge contact / drift | 中间轮中目标事实被触及时的占比，以及在触及时发生语义漂移的比例 | 四组逐轮工件（`drift_benchmark_round_results_*.csv`） | 仅在“触及目标事实”条件下统计，避免无关文本造成虚高漂移率 |
| Failure-mode coding | 基于日志回放与协议化定性分析得到的失败样本类型归纳，用于解释约束保持边界与异常路径 | 统一事件日志与漂移评测工件（`unified_events.jsonl`、`drift_benchmark_results_*.csv`） | 不作显著性检验，承担机制解释而非数值主指标 |

两类测试均采用保守统计策略：当样本量满足最小统计要求时，对组间差异报告显著性检验与置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。

覆盖关系如 Figure 6-2 所示。

```mermaid
flowchart TD
    RQ1["RQ1: End-to-end closed loop stability"] --> H1["H1: Stable Closed Loop"]
    RQ2["RQ2: Gain over simplified context baselines"] --> H2["H2: Context Governance Gain"]
    RQ3["RQ3: Boundary conditions under long interactions"] --> H3["H3: Cost-Quality Boundary"]
    
    H1 --> M1["Metrics:<br>Success rate, p95 latency,<br>retry/backoff behavior"]
    H2 --> M2["Metrics:<br>accuracy, non-contradiction,<br>contradiction / ambiguous"]
    H3 --> M3["Metrics:<br>judge contact / drift,<br>failure-mode coding,<br>recovery indicators"]
    
    subgraph Data_Sources ["Concrete Data Sources"]
        S1["Concurrency Results & Interaction Logs<br>(concurrency_results.csv)"]
        S2["Drift Benchmark & Unified Event Log<br>(drift_benchmark_* / unified_events.jsonl)"]
        S3["Regression Results & Fix Records<br>(regression_results.csv / fix_log records)"]
    end
    
    M1 --> S1
    M2 --> S2
    M3 --> S2
```
*Figure 6-2. Coverage map linking research questions, hypotheses, metrics, and data sources, with four-group drift benchmark as the primary context-governance evidence.*

预期结果层面，H1 期望系统在既定轮次与负载条件下保持稳定闭环；H2 期望最新四组上下文策略在结构化约束保持上呈现可观测差异；H3 期望系统在长轮次与异常条件下仍维持可解释的边界，并能通过日志与漂移评测工件定位主要失稳来源。

