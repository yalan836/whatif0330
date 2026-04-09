# 06 Testing / Evaluation Setup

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
本节采用“方法与预期”写法，不提前报告最终显著性结论。本文设定三条可检验假设，并与 RQ1–RQ3 对齐：H1（闭环稳定性）验证系统在多轮交互中维持“文本生成—状态更新—多模态反馈”闭环的能力；H2（修复有效性）验证关键修复后异常路径失败率是否下降；H3（上下文治理）验证记忆流与上下文控制策略是否抑制长轮次性能劣化。尤其是 H2，不仅服务于结果章中的统计判断，也用于评估关键问题簇修复在阶段迭代中的实际有效性。

验证方式采用保守统计策略：当样本量满足最小统计要求时，对组间差异采用显著性检验并报告置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。指标口径包括 `duration_ms`、`success`、输入/输出 tokens、章节推进连续性与异常复现频次。这里的 baseline 比较逻辑也应在本章明确：并发压测用于观察主链路承载性，A/B/Proposed 对照用于识别记忆治理策略收益，问题簇回归复测用于判断修复路径是否收敛。覆盖关系如 Figure 6-2 所示，该图对应的是“研究问题—假设—指标—数据源”的证据闭环。

```mermaid
flowchart TD
    RQ1["RQ1: End-to-end closed loop stability"] --> H1["H1: Stable Multimodal Loop"]
    RQ2["RQ2: Reliability gain after fixes"] --> H2["H2: Failure Rate Reduction"]
    RQ3["RQ3: Context control under long interactions"] --> H3["H3: Context Drift Mitigation"]
    
    H1 --> M1["Metrics:<br>Success rate, Chapter continuity"]
    H2 --> M2["Metrics:<br>Failure recurrence, Recovery success"]
    H3 --> M3["Metrics:<br>Duration trend, Token growth"]
    
    subgraph Data_Sources ["Concrete Data Sources (Artifacts)"]
        S1["concurrency_results.csv<br>& Interaction Logs"]
        S2["regression_results.csv<br>& fix_log documents"]
        S3["ablation_results.csv<br>& unified_events.jsonl"]
    end
    
    M1 --> S1
    M2 --> S2
    M3 --> S3
```
*Figure 6-2. Coverage map linking research questions, hypotheses, metrics, and data sources.*

预期结果层面，H1 期望在既定轮次下保持稳定闭环；H2 期望在对应异常路径上出现可观测的失败率下降；H3 期望在长轮次中延迟与上下文劣化增长斜率得到控制。以上均作为结果章的待验证目标，而非本章最终结论；这些假设既对应研究问题，也服务于原型成熟度判断。

## 6.4 Execution Protocol and Scope Boundaries
实践评估分为两类执行路径。第一类是常规回放测试：按真实会话顺序重放玩家输入，检查文本响应、图像返回、视频任务轮询、回顾拼接与状态面板更新是否一致。第二类是异常路径复现实验：针对第 5 章中的关键问题簇（日志链路异常、轮次停滞、首帧错位、白屏容错、敏感词拦截、配置鲁棒性）逐项触发并验证“修复后行为”。这两类路径分别对应“功能推进验证”和“修复回归验证”两条评估路线。

执行过程中，评估记录统一包含测试场景标识、输入摘要、触发路径、日志索引、判定结果与备注。对已修复问题采用“是否复发”作为主要判定，对性能类问题采用“趋势是否恶化”作为辅助判定。该流程的目标不是追求一次性全量结论，而是在不超出现有证据的前提下形成可复核测试链路，并为第 7 章结果分析提供可追踪输入。评估的另一项作用，是为后续修复优先级排序提供依据，而不仅仅是记录通过或失败。

本章所界定的评估范围最终由三类真实工件承接：并发压测工件用于回答主链路稳定性问题，A/B/Proposed 对照工件用于回答上下文治理策略收益问题，问题簇回归工件用于回答修复路径是否收敛的问题。与这些工件对应的实证结果、统计差异与解释边界，将在第 7 章统一呈现。本章的收束原则是：只给出评估设计、证据来源和解释前提，不提前把结果性判断分散写入设置章，从而保持“设置”与“结果”之间的清晰边界。

## 完成状态
- [x] 测试方法覆盖目标
- [x] 环境可复现
- [x] 假设检验方法与预期明确
- [x] 评估设置与结果章节边界已拉开
