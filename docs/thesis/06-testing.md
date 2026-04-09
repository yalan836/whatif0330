# 06 Testing

## 6.1 Testing Methods
本研究采用分层测试方法，以“功能正确性—链路协同性—系统稳定性—异常可恢复性”四层为主线。功能测试关注单回合交互是否能够稳定输出叙事文本、状态更新与多模态资产；集成测试关注文本、图像、视频链路在异步条件下能否保持时序一致；稳定性测试关注长轮次交互下延迟增长、上下文膨胀与成功率变化；异常路径测试关注修复后系统在失败场景中的降级与恢复能力。该设计与第 5 章的实现问题簇一一对应，使测试结果能够直接回答“修复是否有效、在何种边界下失效”。在本项目中，测试不仅是论文结果的证据来源，也是原型迭代与修复优先级排序的重要依据。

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

## 6.2 Testing Environment
测试环境与第 5 章实现环境保持一致，以控制版本漂移对结果解释的干扰。运行基座为 Windows 开发环境 + Next.js App Router + TypeScript 全栈链路，测试输入来自真实交互回放与历史修复路径复现。数据层主要采用 `logs/run_logs/game_metrics.jsonl` 中的 API 性能记录，以及 fix_log 中的问题修复文档与验证记录。为保证可追溯性，测试阶段统一通过 trace/request/session 字段串联关键请求，并在回放时对齐章节轮次与时间戳顺序。

本章不额外引入新的外部压测平台或独立实验集群，避免方法章与实现章口径不一致。所有测试流程均以当前仓库可复核工件为基础，确保后续 Results 章节能够复现“数据来源—分析口径—结论边界”的完整链路。需要明确的是，本章测试环境聚焦仓库内可复现的运行环境，不把部署后 Web 或 EXE 环境验证纳入正式测试范围；该路线保留为后续工作的独立验证任务。

作为测试证据链中的底层样例，结构化日志字段直接决定了后续是否能够按 `traceId / requestId / sessionId` 回溯请求、聚合测试结果并复核异常路径。因此，本章补充一个日志样例截图，用于说明证据并非抽象概念，而是落在可检索、可比对、可审计的具体字段上。日志证据样例如 Figure 6-3 所示。

![Figure 6-3 Logging Evidence Sample](../ppt规划/assets/fig-7-3-logging-evidence-sample.png)
*Figure 6-3. Structured logging sample with traceable fields used for testing evidence collection and audit.*

## 6.3 Hypothesis Testing
本节采用“方法与预期”写法，不提前报告最终显著性结论。设定三条可检验假设，并与 RQ1–RQ3 对齐：H1（闭环稳定性）验证系统在多轮交互中维持“文本生成—状态更新—多模态反馈”闭环的能力；H2（修复有效性）验证关键修复后异常路径失败率是否下降；H3（上下文治理）验证记忆流与上下文控制策略是否抑制长轮次性能劣化。尤其是 H2，不仅服务于结果章中的统计判断，也用于评估关键问题簇修复在阶段迭代中的实际有效性。

验证方式采用保守统计策略：当样本量满足最小统计要求时，对组间差异采用显著性检验并报告置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。指标口径包括 `duration_ms`、`success`、输入/输出 tokens、章节推进连续性与异常复现频次。覆盖关系如 Figure 6-2 所示，该图对应的是“研究问题—假设—指标—数据源”的证据闭环。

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

## 6.4 Practical Testing
实践测试分为两类执行路径。第一类是常规回放测试：按真实会话顺序重放玩家输入，检查文本响应、图像返回、视频任务轮询、回顾拼接与状态面板更新是否一致。第二类是异常路径复现实验：针对第 5 章中的关键问题簇（日志链路异常、轮次停滞、首帧错位、白屏容错、敏感词拦截、配置鲁棒性）逐项触发并验证“修复后行为”。这两类测试分别对应“功能推进验证”和“修复回归验证”两条阶段路线。

执行过程中，测试记录统一包含测试场景标识、输入摘要、触发路径、日志索引、判定结果与备注。对已修复问题采用“是否复发”作为主要判定，对性能类问题采用“趋势是否恶化”作为辅助判定。该流程的目标不是追求一次性全量结论，而是在不超出现有证据的前提下形成可复核测试链路，并为第 7 章结果分析提供可追踪输入。实践测试的另一项作用，是为后续修复优先级排序提供依据，而不仅仅是记录通过或失败。

## 6.5 Final Results Backfill and Remaining Risks
基于 `logs/testing_results/` 的最新实测工件，本章完成对并发压测、A/B/Proposed 对照实验、异常回归复测与问卷模板的结果回填。结果写入遵循“真实工件优先、统计门槛一致、结论边界显式”原则，避免以推断替代证据。本节既是最终结果回填，也是对前期测试活动的统一收束。

### 6.5.1 Concurrency Stress Test (1/2/4/8/16)
并发压测采用文本主链路 `/api/ai/text`，每档固定 50 请求。结果显示五档均达到 100% 成功率，吞吐量随并发提升呈上升趋势，`p95` 时延集中在约 3.9~4.1s 区间，表明系统在当前 API 延迟特征下可维持稳定响应。

| concurrency | total_requests | success_count | fail_count | throughput_rps | p95_ms |
|---|---:|---:|---:|---:|---:|
| 1 | 50 | 50 | 0 | 0.3195 | 3905.50 |
| 2 | 50 | 50 | 0 | 0.6016 | 3940.35 |
| 4 | 50 | 50 | 0 | 1.1828 | 4064.20 |
| 8 | 50 | 50 | 0 | 2.1971 | 3953.75 |
| 16 | 50 | 50 | 0 | 3.9090 | 4140.00 |

### 6.5.2 Ablation (Baseline A/B/Proposed, 30 each)
对照实验每组 30 条有效长轮样本（22 轮），满足推断统计门槛。这里的三组并非三套不同模型，而是同一文本生成链路下的三种上下文策略：Baseline A 为“无记忆流、仅全量历史拼接”，Baseline B 为“有记忆流但无重要性量化，仅按新鲜度与相关度检索”，Proposed 为“记忆流 + 新鲜度 + 相关度 + 重要性量化”的完整方案。测试时固定模型配置、提示模板和输入轮次，仅切换上下文组织方式，以观察记忆治理策略本身的收益。

从比较意图看，Baseline A 用来回答“若直接堆叠长历史，系统会付出什么代价”；Baseline B 用来回答“仅靠基础检索是否已经足够”；Proposed 则用来验证“重要性量化是否在基础检索之上带来额外改进”。三组成功率均为 100%，漂移标记均为 0。时延层面，Proposed 相比 Baseline A 显著更低（`p=0.0000`, `95%CI=[-1918.30,-868.37]`, `d=-1.3432`）；相比 Baseline B 未达显著差异（`p=0.2398`, `95%CI=[-151.62,606.08]`, `d=0.3035`）。

| group | n | mean_ms | median_ms | IQR | success_rate | drift_rate |
|---|---:|---:|---:|---:|---:|---:|
| Baseline A | 30 | 7251.03 | 7230.50 | 1614.75 | 100.00% | 0.00% |
| Baseline B | 30 | 5630.47 | 5546.50 | 900.00 | 100.00% | 0.00% |
| Proposed | 30 | 5857.70 | 5668.50 | 1053.75 | 100.00% | 0.00% |

### 6.5.3 Regression Retest for 5.3.1~5.3.8
回归复测按问题簇逐类执行，每类 10 次接口级触发。结果显示：5.3.1、5.3.2、5.3.4、5.3.5、5.3.6、5.3.8 复发率为 0%；5.3.3 与 5.3.7 复发率为 100%，对应恢复成功率为 0%。这说明“总体修复有效”与“局部路径仍不闭环”同时成立，需在结果章中单独讨论失败边界。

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

### 6.5.4 User Survey Progress
用户问卷已准备统一模板，用于后续补充体验采集。当前本章仅保留问卷采集口径与结构完成度说明，不将其作为本轮量化结果来源。现阶段问卷的主要意义在于为后续成熟阶段测试提供统一采集框架，而非在本轮直接输出体验结论。

### 6.5.5 Remaining Risks and Interpretation Boundaries
当前主要风险集中在两类：第一，5.3.3 视频链路相关异常在接口级复测中仍高复发，提示该路径鲁棒性不足；第二，5.3.7 的连接测试链路仍受 Gemini test endpoint 条件约束，导致在非 Gemini 主链路配置下出现复发。上述风险不影响“并发与主链路稳定性已达标”的结论，但限制了“全链路均闭环稳定”的外推边界。部署后环境验证仍保留为后续工作，不纳入本节风险判定范围。

## 完成状态
- [x] 测试方法覆盖目标
- [x] 环境可复现
- [x] 假设检验方法与预期明确
- [x] 最终结果已按真实工件回填
