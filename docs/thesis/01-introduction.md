# 01 Introduction

## 1.1 Background and Context
近年来，基于大语言模型的内容生成能力快速提升，交互式文本系统也因此从“固定分支脚本”逐步走向“动态生成叙事”[12]。然而，当系统目标从单次文本生成扩展为持续的多轮互动体验时，研究问题也随之发生变化：用户需要的不仅是连续剧情，还包括与剧情同步的视觉反馈、状态变化和可回顾资产，例如分镜与视频。这使核心挑战从“模型能否生成一句话”转向“系统能否在多轮交互中持续输出可解释、可追踪、可恢复的多模态结果”。

在这一背景下，What-if 项目被本文作为面向 LLM 多模态互动叙事系统的 Web 应用工程实证载体。对于此类系统而言，文本、图像与视频链路在接口形式、时延特征与失败模式上存在显著差异，多轮交互又会持续推高上下文成本，而外部 API 波动、超时与异常恢复几乎不可避免；与此同时，系统还必须保留可追踪请求链路并满足日志脱敏约束。因此，互动叙事中的多模态生成问题在本文中被明确建模为一个同时涉及闭环稳定性、长上下文治理与运行期可观测性的系统工程研究问题[1][2]。

在互动叙事研究中，“剧情可控性”与“用户输入驱动的动态重规划”一直是核心议题：前者强调叙事结构与角色一致性的平衡，后者强调系统在用户干预后维持可玩性与连贯性，这与本项目“观众反馈实时影响剧情走向”的目标直接对应[3][4][13][14]。当交互轮次持续增加时，系统会进一步面对上下文碎片化、关键信息被稀释以及长期一致性下降的问题。围绕新鲜度、相关度与重要性组织长期记忆召回的思路，已有经典工作 `Generative Agents` 在开放式社会模拟中给出代表性范式[5]；但其原始语境主要服务于多智能体沙盒中的行为连续性，而不是受世界规则、状态系统与多模态反馈共同约束的实时 Web 互动叙事。基于此，本文承接其“将长期交互拆分为可检索记忆流”的基本思想，并将动态记忆流机制定义为实现长上下文治理的核心手段：通过对交互事件的持续写入、轻量化评分与检索回注，在受限上下文预算内维持跨回合叙事连贯性，同时兼顾状态同步与实时响应约束。

本论文依托 What-if 项目展开。该项目已具备完整系统基础：前端负责自由输入与状态呈现，后端路由统一调度模型，核心流程实现“文本先反馈、图像后生成、视频异步轮询”，日志层则支持 trace/request 级别追踪与敏感信息脱敏。上述现状为论文开展“方法—实现—评估”闭环研究提供了可核验的工程载体。

## 1.2 Research Aim and Scope
本研究的总体目标是：围绕高自由度多轮互动叙事场景，设计并验证一套**可持续、多模态、可观测**的系统方案，使用户输入能够在真实工程条件下持续转化为稳定、连贯、可回顾的交互体验。为实现这一目标，本文将 What-if 系统视为研究验证载体，用于考察系统是否能够在每轮交互中同时完成三层闭环：在语义层把用户输入转化为结构化叙事与状态更新，在内容层将叙事结果扩展为图像与视频等多模态资产，在工程层通过回退、轮询与日志追踪维持系统鲁棒性与可审计性。

因此，本文的研究范围被明确限定为“面向 LLM 多模态互动叙事系统的 Web 应用工程研究”。本研究关注的核心不是一次性演示能否成功，而是在真实工程约束下，系统能否稳定支持多轮互动叙事，并以可回溯日志、可复核流程与可比较基线形成可验证证据。由此，后文所有方法设计、实现说明和实验评估，均服务于对研究目标与研究问题的回答，而非产品功能清单的展示。

## 1.3 Research Objectives
为实现上述研究目标，并使后文 RQ1-RQ3 具备可验证支撑，本文将研究目标进一步具体化为四个相互关联的研究任务。首先，本文旨在设计并验证一种面向多轮互动叙事的可持续闭环系统架构，以回答多模型、多模态与多状态链路在真实 Web 环境下如何形成稳定协同，并在外部模型波动条件下保持可追踪、可恢复的运行能力。其次，本文旨在设计并实现以动态记忆流机制为核心的长上下文治理方法，以回答系统如何在有限上下文预算下缓解记忆遗忘、上下文膨胀与长轮叙事连贯性下降，并将长期交互中的关键事件重新组织为可检索、可回注的上下文证据。再次，本文旨在建立面向系统稳定性、上下文治理收益与长期运行边界的评估框架，使闭环稳定性、成本控制、语义保持与异常恢复不再停留于抽象判断，而能够被日志、脚本化实验与独立语义评估所共同支撑。最后，本文旨在通过横向策略对照与纵向长轮评估识别动态记忆流机制的有效边界，并从结果中抽象出叙事型 AI 记忆建模的后续研究问题。

在这一目标体系中，统一编排架构、状态仲裁、结构化日志与容错链路并不是研究目标本身，而是支撑研究验证的工程载体。相应地，本文将在后文把“叙事漂移”“体验失稳”等概念操作化为一组可观测代理指标：其中，`drift_rate` 与章节/轮次连续性失稳信号用于提示上下文衰减趋势，独立 judge 的 `coherence_score_1_5` 与 `persona_retention_score_1_5` 用于表征语义层保持，`recurrence_rate` 与 `recovery_success_rate` 则用于补充表征异常路径的鲁棒性边界。上述定义将在 Chapter 06 中系统展开，并与 Chapter 07 的核心结果分析及 Chapter 08 的边界讨论共同支撑研究问题回答。

## 1.4 Research Questions
围绕上述目标，本文提出三个研究问题。RQ1 关注的是：在高自由度多轮输入条件下，动态记忆流机制、多模型编排与容错机制如何共同影响“叙事生成—状态更新—多模态反馈”端到端闭环的稳定性及其可持续运行边界。该问题聚焦的是系统主链路能否形成稳定闭环，而非具体上下文策略之间的优劣排序。

RQ2 进一步追问：在统一的长轮任务、最近窗口与召回约束下，与静态滑动窗口截断、轻量启发式检索和通用向量检索等简化上下文组织策略相比，本文提出的动态记忆流机制在成本、响应时延、任务完成度与语义保持之间形成了何种收益-代价权衡。该问题本质上是一个横向策略消融问题，用于验证机制本身是否相对于既有简化基线具有可解释的相对收益。

RQ3 则聚焦纵向长轮与边界压力问题：当交互轮次持续增加、上下文规模不断累积，且异常路径被显式触发时，本文采用的长上下文治理与工程控制策略在性能衰减、语义保持与异常恢复方面呈现何种边界条件。这里的“叙事漂移”与“体验失稳”并不直接以主观印象判定，而是通过后文定义的一组代理指标进行近似表征，包括 `drift_rate`、章节/轮次连续性失稳信号、独立 judge 的 `coherence_score_1_5` 与 `persona_retention_score_1_5`，以及异常复发率与恢复成功率等指标。由此，RQ2 与 RQ3 分别对应横向机制收益验证与纵向压力边界验证，其关注维度保持明确区分。

## 1.5 Research Significance and Contributions
为避免引言停留在“项目背景 + 目标说明”层面，本文在研究意义之外进一步明确自身贡献。首先，在问题建模层面，本文将高自由度多轮互动叙事中的“文本生成—状态更新—多模态反馈—日志追踪”统一建模为可验证的系统闭环，而非单次内容生成任务。其次，在方法设计层面，本文提出以动态记忆流机制为核心的长上下文治理路径；需要强调的是，围绕新鲜度、相关度与重要性组织记忆召回的基本思想并非本文首创，而是承接了 `Generative Agents` 等既有记忆流研究[5]。本文的方法贡献在于：将这一思路迁移并改造到受世界规则、状态系统、多模态反馈与实时 Web 交互约束共同作用的互动叙事场景中，使其能够作为可执行、可复核的上下文治理机制运行。

再次，在认识层面，本文并不把跨域迁移本身包装为最终贡献，而是通过系统性对照实验识别出一个更具研究意义的发现：直接移植的线性启发式记忆重要性建模，在规则约束型互动叙事中可能不足以稳定捕捉具有跨回合因果约束力的“剧情锚点”，从而提示叙事型 AI 的记忆建模需要从启发式加权进一步走向 `structure-aware` 的结构感知方向。与此同时，本文在真实 Web 应用工程环境中实现多模型编排、失败回退、异步轮询与结构化追踪，为研究结论提供可落地的实验载体；在证据框架层面，本文建立高并发鲁棒性评估、策略对照实验与异常边界条件回归验证相结合的评估路径，使“何处有效、何处仍有边界”能够被定量说明。

从研究意义上看，本文尝试把“LLM 内容能力”与“软件工程证据标准”结合起来，关注的不仅是模型输出质量，更是系统级可复现性、可解释性与有效性威胁控制，这一视角可补足“仅报告模型表现、不报告工程闭环”的常见缺口。就互动叙事而言，本项目强调“持续接收反馈并重规划剧情”的机制，这与交互叙事中对叙事控制与动态生成协同的研究路径一致，可为“个性化叙事体验”提供可实现的工程范式[3][4]。在方法意义上，本文将动态记忆流机制用于长剧情上下文治理，使系统在有限上下文预算下仍能优先调取关键记忆，并为后续长上下文治理提供可检验的工程路径[5]。更重要的是，本文的价值并不止于完成系统实现，而在于通过真实系统评估明确提出一个面向叙事型 AI 的后续研究问题：当剧情演进依赖少量跨章节、跨回合持续生效的事件时，何种记忆表示与重要性建模才能真正识别具有结构约束力的叙事锚点。在工程与实践层面，项目沉淀了多模型编排、失败平滑降级、任务轮询、统一日志口径和追踪链路等可迁移模式，使系统优化能够从经验驱动转向证据驱动。若后续按附录规范补全仓库链接、实验口径与日志样本，本研究还具备形成可复查工件包（artifact package）的潜力，为同行复现实验与二次研究提供基础。

## 1.6 Thesis Structure
本文其余章节安排如下。Chapter 02（Literature Review）围绕互动叙事、多模态生成与 AI 软件工程实践进行分层综述，形成研究空白与本文定位。Chapter 03（Research Methodology）给出研究设计、数据采集与分析路径，说明研究哲学、实验策略与有效性控制措施。Chapter 04（System Design）展开系统架构、关键机制、技术选型与数据处理流程，解释核心设计决策及其与研究问题的对应关系。Chapter 05（Implementation）描述方法如何落地为可运行系统，并总结关键工程化机制与实现约束。Chapter 06（Evaluation Setup）定义评估对象、测试环境、假设检验流程与指标口径，为结果分析建立方法学基础。Chapter 07（Results and Analysis）展示定量结果并回答研究问题，报告与基线方案的对比及效应解释。Chapter 08（Discussion, Limitations, and Reflection）讨论优势与限制、边界条件、改进方向及研究过程反思。Chapter 09（Conclusion）总结主要发现、学术与工业价值，并给出后续研究路线。后置章节 Chapter 10–13 则分别为致谢、References、Bibliography 与 Appendices，用于学术规范补全与复现支撑。

## 1.7 Problem Space Snapshot
为避免“问题空间”仅停留在文字层，本节通过系统闭环架构概念图（如 Figure 1-1 所示）直观展示面向多模态互动叙事的系统工程挑战。如图所示，系统不仅需要接收用户的自由输入，还必须在底层完成错综复杂的任务流转：从状态机对交互行为的严格仲裁，到基于新鲜度、相关度与重要性的动态记忆提取，再到文本叙事的生成与状态回写，最终触发异构模型下的图像同步生成与视频异步轮询。这一高度耦合的“输入解析—状态仲裁—文本生成—记忆更新—多模态异步反馈—全局日志追踪”链路，使得在长交互周期内维持状态一致性与系统稳定性成为极具挑战的 Web 应用工程难题。正是对这一链路的有效控制与评估，构成了本文的核心研究价值。

```mermaid
flowchart TD
    %% User Interaction
    User(("Player Free-Form Input"))
    
    %% Core System Loop
    subgraph System_Boundary ["What-if Closed-Loop Architecture"]
        direction TB
        
        %% State & Memory Management
        subgraph Context_Governance ["Context Governance & State Arbitration"]
            State_Machine["State Machine<br/>(Sanity, Inventory, Chapter Constraints)"]
            Heuristic_Retrieval{"Dynamic Memory Stream<br/>(Freshness, Relevance, Importance)"}
            Memory_DB[("Event History DB")]
        end
        
        %% Multi-Model Pipeline
        subgraph Generation_Pipeline ["Heterogeneous Multimodal Generation"]
            LLM_Text["LLM Text Engine<br/>(Narrative Generation & State Delta)"]
            Image_Gen["Image Generation<br/>(Synchronous Feedback)"]
            Video_Gen["Video Generation<br/>(Asynchronous Polling)"]
        end
        
        %% Logging
        Logger[("Traceable Structured Logging<br/>(End-to-End Observability)")]
    end
    
    %% Output
    Output_UI["Multimodal UI Rendering"]

    %% Data Flow
    User -->|1. Action Request| State_Machine
    State_Machine -->|2. State Context| Heuristic_Retrieval
    Memory_DB -.->|Historical Events| Heuristic_Retrieval
    Heuristic_Retrieval -->|3. Bounded Context| LLM_Text
    
    LLM_Text -->|4. Update Variables| State_Machine
    LLM_Text -->|5. Archive Event| Memory_DB
    
    LLM_Text -->|6. Narrative Text| Output_UI
    LLM_Text -->|7. Visual Prompts| Image_Gen
    Image_Gen -->|8. Base Frame Data| Video_Gen
    
    Image_Gen -.->|Image Result| Output_UI
    Video_Gen -.->|Async Video Result| Output_UI
    
    %% Log Tracing
    State_Machine -.->|Trace| Logger
    LLM_Text -.->|Trace| Logger
    Image_Gen -.->|Trace| Logger
    Video_Gen -.->|Trace| Logger
```
*Figure 1-1. Conceptual diagram of the What-if closed-loop architecture illustrating the complexity of multimodal interaction and context governance.*
