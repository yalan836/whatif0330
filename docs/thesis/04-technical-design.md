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

在机制层，动态记忆流是本章最核心的设计。为了降低长对话导致的上下文漂移，系统将历史交互拆分为原子事件并进行检索回注，在有限上下文预算内保持剧情与角色一致性。需要强调的是，当前项目中的“记忆检索”并非基于 embedding 的语义向量检索，而是一个轻量、可审计的启发式排序过程：它综合考虑局部词面相关性、时间新近性与角色权重三类信号，对更可能影响当前决策的历史片段赋予更高优先级。

这一设计是当前系统在工程约束下的有意取舍：一方面，本文的方法本体运行在实时文本主链路中，首要目标是维持回合级响应速度与交互节奏；另一方面，当前互动叙事场景高度依赖物品名、地点名、章节状态、规则字段与角色约束等结构化术语，局部词面重合本身就具有较强约束价值；同时，当前排序机制可直接映射为可解释分数，便于日志审计、失败分析与后续消融对照。基于这些原因，项目实现层仍将当前轻量、可审计的实时排序机制保留为系统默认的上下文治理策略。

需要特别说明的是，系统默认实现与论文中的实验命名并不是同一个层次的问题。第 7 章为了与最新四组结果保持一致，将通用向量检索方案记为 `Proposed`，将当前启发式重要性排序方案记为 `Baseline C`；但这并不意味着项目在运行时已经把通用向量检索切换为默认主链路。换言之，本章讨论的是工程默认机制，结果章讨论的是统一实验预算下的策略比较。

同样需要说明的是，上述权重并非来自已经完成的全局参数最优化，但也并非无约束设定。更准确地说，`0.6 / 0.25 / 0.15` 分别对应“局部词面相关性”“时间新近性”和“角色约束先验”三类信号的相对占比，其作用不是宣称全局最优，而是为当前原型阶段提供一个可解释、可复核的工作点。与之相对，Baseline B 仅按关键词包含关系截取少量历史片段，而论文结果章中的 Baseline C 对应的正是这里描述的轻量排序与固定上限筛选机制。

## 4.3 Data Manipulation Techniques
数据处理遵循“采集—标准化—检索—回注—审计”闭环。采集阶段将每轮输入、模型输出、状态更新与异常事件统一为结构化记录；标准化阶段将非结构化文本映射为可索引字段；检索阶段基于词面相关性、时间邻近性与角色先验信号生成候选优先级；回注阶段将候选片段压缩后注入提示上下文；审计阶段通过请求级追踪标识串联端到端链路，支持结果复盘与失败定位。该处理流程确保数据既服务实时推理，也服务实验复现。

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
    
    E --> F["Heuristic Scoring<br/>(token overlap + linear recency + role weight)"]
    F --> G["Top-K Filter<br/>(fixed recall upper bound; Top 5 scored events)"]
    
    G --> G1["Chronological Sort"]
    
    D --> H["Context Injection<br>(LLM prompt assembly)"]
    G1 --> H
    
    H --> I["Text Generation + State Update"]
    I --> J["Image / Video Async Pipeline"]
    I --> K["Trace Logging & Audit"]
```
*Figure 4-4. Dynamic memory flow retrieval with token-overlap relevance, linear recency, and role-aware weighting.*
