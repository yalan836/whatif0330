# 04 System Design

## 4.1 System Architecture and Design
本文采用前后端协同的 Web 应用工程架构：前端负责交互编排与状态呈现，后端负责模型路由、任务编排与日志追踪。玩家动作首先进入前端控制层并被规范化为可执行请求，随后由服务层将请求分发至文本、图像、视频三条能力链路。该架构的关键在于多轮交互中的可持续性，包括状态一致性、失败可恢复性与链路可观测性。为保证回合推进连续，系统采用“文本先返回、图像后补齐、视频异步轮询”的分层反馈机制，使用户在高延迟生成任务下仍可维持交互节奏。该取舍与“尾延迟主导整体体验”的工程认识一致，也构成了后文评估系统主链路稳定性的结构前提。整体架构示意如 Figure 4-1 所示[23]。

```mermaid
graph TD
    User(("Player")) -->|"Natural-language commands / option clicks"| UI["Web Frontend Interface (React)"]
    
    subgraph Frontend ["Frontend Application Layer (Client)"]
        UI -->|"Trigger Actions"| Controller["Frontend Control Layer"]
        Controller <-->|"Read/Update"| Store[("State Management Library (Zustand)")]
        Controller -->|"Assemble Context Prompt"| AIService["Frontend AI Service Layer"]
    end
    
    subgraph Backend ["Backend Route Gateway (Next.js API)"]
        AIService -->|"HTTP Requests"| APIRoutes["/api/ai/* or /api/doubao/*"]
        APIRoutes -->|"Logging Middleware"| Logger["Local Structured Log Writer"]
    end
    
    subgraph External ["External Infrastructure"]
        APIRoutes -->|"API Requests"| LLM["Large Language Models (Gemini/DeepSeek)"]
        APIRoutes -->|"API Requests"| Media["Multimodal Generation (Doubao/Gemini)"]
        AIService -.->|"Direct Frontend Connection (Bypass Proxy)"| LLM
    end
    
    LLM -->|"Return JSON (Narrative/State/Prompts)"| APIRoutes
    Media -->|"Return Image/Video URLs"| APIRoutes
    APIRoutes -->|"Parse and Validate Data"| AIService
    Store -->|"State Mapping and View Rendering"| UI
```
*Figure 4-1. System architecture linking frontend orchestration, backend route handlers, and external multimodal services.*

为了让抽象架构与真实可运行原型建立对应关系，本章保留主界面截图作为界面锚点。该图对应主交互界面组件（`MainGameUI`）中的真实运行时组合：剧情主视口、选项与自由输入区共同承接玩家交互，状态面板、库存、地图与物理状态则读取 `Zustand` 驱动的集中状态容器。因此，Figure 4-2 的作用是把“叙事反馈—状态回写—交互输入”三者在同一屏幕中的耦合关系可视化。真实运行界面如 Figure 4-2 所示。

![Figure 4-2 Main Runtime Interface](images_en/game-main-ui+en.png)
*Figure 4-2. Runtime interface mapped to narrative history, player input, and state-container-driven panels in the implemented main interaction component.*

核心请求链路遵循“玩家输入→结构化推理→状态更新→多模态回放”的时序范式。每轮先由文本模型生成叙事与结构化状态更新，再由图像链路产出当轮场景，最后以当轮图像作为视频首帧触发视频任务并轮询结果。该链路通过异步与降级策略避免高时延阻塞主交互线程，确保章节回合可持续推进。链路级时序关系如 Figure 4-3 所示。

```mermaid
flowchart TD
    Start(["Receive Player Input (Option / Free Text)"]) --> Assemble["Assemble Context (History + Player State + World Rules)"]
    Assemble --> StatePriority["Inject Structured State Snapshot<br/>(state constraints before recalled history)"]
    StatePriority --> PromptGen["Generate Structured Prompt<br/>(prompt-template module)"]
    PromptGen --> LLMCall{"Call LLM<br/>(frontend AI service layer)"}
    
    LLMCall -->|"Success"| Parse["Parse Returned JSON Data"]
    LLMCall -->|"Failure/Timeout"| Retry["Retry Strategy / Error Notice"]
    Retry --> LLMCall
    
    Parse --> Extract["Extract: Narrative, Options, State Updates (HP/Items), Storyboard Prompts"]
    Extract --> Validate["State Validation & Arbitration<br/>(check structured update before commit)"]
    Validate --> UpdateStore["Update Central State Container"]
    
    UpdateStore --> UIRender["Immediately Render Latest Narrative and State Panels"]
    UpdateStore --> Placeholder["Create StoryboardItem Placeholder (isGenerating=true)"]
    
    Placeholder --> ImageGen["Async Image Generation API Call (Doubao First, Gemini Fallback)"]
    
    ImageGen -->|"Image URL Returned"| VideoGen["Create Async Video Task (with First Frame and Camera Motion)"]
    ImageGen -->|"Failure"| Fallback["Graceful Degradation (Reuse Previous Frame)"]
    
    VideoGen --> PollStatus{"Poll Task Status (Every 5s)"}
    PollStatus -->|"Running"| PollStatus
    PollStatus -->|"Succeeded"| End(["Write Video URL into Placeholder and Display Dynamic Visual Asset"])
    PollStatus -->|"Failed / Timeout"| Fallback
    
    Fallback --> End(["Display Static Image and Clear Loading State"])
```
*Figure 4-3. Core interaction workflow with state-priority prompting, structured update validation, and graceful multimodal fallback.*

## 4.2 Design Rationale, Technologies, and Core Mechanisms
技术栈层面，系统采用 Next.js + TypeScript 作为全栈承载框架，以统一前后端工程边界与部署路径；状态管理采用集中式 Store 以保证章节推进与物品状态更新一致。上述技术选型的意义，不在于追求框架新颖性，而在于让后文关于稳定性、可恢复性与可观测性的论证具备统一且可追踪的工程基础。模型层面则采用多模型编排策略：文本推理负责剧情推进与结构化输出，图像模型负责场景可视化，视频模型负责动态镜头扩展，以避免多模态资产补全阻塞叙事主线生成。

在机制层，动态记忆流是本章最核心的设计。为了降低长对话导致的上下文漂移，系统将历史交互拆分为原子事件并进行检索回注，在有限上下文预算内保持剧情与角色一致性。本文采用的 `Proposed` 方法以向量化检索作为历史召回主机制：系统先保留固定最近窗口，再对其余历史事件生成语义向量表示，并依据与当前输入的相似度选出少量高相关片段回注上下文，从而在受限预算内优先保留对后续事实、规则、状态与因果判断具有约束力的历史证据。

这一设计服务于本文的核心目标，即在实时文本主链路中同时维持响应速度、跨轮一致性与检索有效性。对于互动叙事场景而言，影响后续生成质量的关键不只是“保留更多历史”，而是能否稳定命中真正决定后续判断的叙事锚点。因此，本文在实现层采用“最近窗口 + 向量召回 + 固定上限筛选”的组织方式，将长上下文治理明确落实为可运行、可复核的系统机制。

同样需要说明的是，上述检索流程并不宣称已经达到全局最优，而是作为本文在统一工程约束、统一上下文预算与统一评测协议下采用的正式实现方案。与结果章中的 Baseline A/B/C 相比，本文方法的区别不在于单纯增加历史数量，而在于通过向量召回更稳定地保留对后续叙事约束最关键的历史线索。

## 4.3 Data Manipulation Techniques
数据处理遵循“采集—标准化—检索—回注—审计”闭环。采集阶段将每轮输入、模型输出、状态更新与异常事件统一为结构化记录；标准化阶段将非结构化文本映射为可索引字段；检索阶段对历史事件构建向量表示，并结合当前输入完成语义召回；回注阶段将召回片段压缩后注入提示上下文；审计阶段通过请求级追踪标识串联端到端链路，支持结果复盘与失败定位。该处理流程确保数据既服务实时推理，也服务实验复现。

在多模态数据处理上，系统将文本、图像、视频结果统一映射到同一回合语义坐标。文本负责“语义主线”，图像负责“场景锚点”，视频负责“时间扩展”；三者通过回合编号与状态快照绑定，避免跨回合错配。若图像或视频链路失败，系统触发平滑降级并保留主线推进，防止回合中断导致的体验断裂。

## 4.4 System Mechanisms and Layered Realization
从系统实现机制看，整套方案可分为四个层次：交互控制层负责接收玩家输入并驱动回合状态迁移；服务编排层负责封装文本、图像、视频调用与错误处理；路由与代理层负责统一外部模型请求入口与鉴权边界；日志与追踪层负责链路审计、异常归因与实验复核。上述分层的目的，在于实现“叙事逻辑、模型能力与工程鲁棒性”的物理与逻辑解耦。

在上述分层之外，还需要明确一个更关键的裁决原则：系统的唯一事实来源不是检索出的历史片段，也不是模型生成的自由叙事文本，而是结构化运行时状态。历史上下文机制的职责是为模型提供回忆线索，状态容器的职责则是保存当前回合结束后真正可执行的事实结果。当前链路中，这一优先级关系体现在两个环节：其一，在生成前将关键结构化状态以前置约束形式注入模型上下文，以降低输出与现态冲突的概率；其二，在生成后仅将经过结构化解析的状态更新提交为系统事实，再由界面据此完成渲染。

对于 Figure 4-3 中的“State Validation & Arbitration”节点，其核心抽象可以概括为一项基本原则：结构化状态优先于叙事文本（Structured State > Narrative Text）。即结构化状态是系统可执行事实的唯一依据，而叙事文本仅为模型生成的可视化结果。该节点将这一裁决边界落实为两项核心动作：
前置约束（生成前）：将关键状态作为条件前置，降低模型输出与当前事实冲突的概率。
单向解析（生成后）：坚持“先解析、后提交”，即严格从结构化输出中提取状态更新并写入系统，绝对禁止从自由叙事文本中反向推断或覆写世界事实。

关键流程上，系统在单回合内优先保证叙事反馈速度，再补全视觉资产；在多回合上优先保证状态一致，再优化生成质量。这种“先可用、后增强”的实现策略确保系统在真实 API 波动条件下仍具备可运行性与可解释性。需要再次强调的是，状态一致性的实现依赖结构化状态容器对系统事实的统一持有与提交，而动态记忆流只作为生成前的历史增强模块存在。动态记忆流检索流程如 Figure 4-4 所示。

```mermaid
flowchart TD
    A["Player Input (round t)"] --> B["Memory Stream Update<br/>(memory stream storage)"]
    B --> C["Context Partitioning"]
    
    C -- "slice(-15)" --> D["Recent Context<br>(Top 15 latest events)"]
    C -- "remaining" --> E["Historical Candidates"]
    
    E --> F["Vector Retrieval<br/>(semantic similarity over encoded history)"]
    F --> G["Top-K Filter<br/>(fixed recall upper bound; Top 5 recalled events)"]
    
    G --> G1["Chronological Sort"]
    
    D --> H["Context Injection<br>(LLM prompt assembly)"]
    G1 --> H
    
    H --> I["Text Generation + State Update"]
    I --> J["Image / Video Async Pipeline"]
    I --> K["Trace Logging & Audit"]
```
*Figure 4-4. Dynamic memory flow retrieval with recent-window preservation, vector-based historical recall, and fixed-budget context injection.*
