# 04 Technical Aspects / Solution Design

## 4.1 System Architecture and Design
本章不把系统设计视为对现有代码结构的静态介绍，而把它视为对研究问题的直接回应。针对第 1 章提出的“如何在高自由度多轮输入下维持系统闭环稳定与叙事一致性”，本文采用前后端协同的 Web 应用工程架构：前端负责交互编排与状态呈现，后端负责模型路由、任务编排与日志追踪。玩家动作首先进入前端控制层并被规范化为可执行请求，随后由服务层将请求分发至文本、图像、视频三条能力链路。该架构的关键不在于单次生成质量，而在于多轮交互中的可持续性，包括状态一致性、失败可恢复性与链路可观测性。为保证回合推进连续，系统采用“文本先返回、图像后补齐、视频异步轮询”的分层反馈机制，使用户在高延迟生成任务下仍可维持交互节奏。该取舍与“尾延迟主导整体体验”的工程认识一致，也构成了后文评估系统主链路稳定性的结构前提。整体架构示意如 Figure 4-1 所示[10]。

```mermaid
graph TD
    User(("Player")) -->|"Natural-language commands / option clicks"| UI["Web Frontend Interface (React)"]
    
    subgraph Frontend ["Frontend Application Layer (Client)"]
        UI -->|"Trigger Actions"| Controller["Core Controller (useGameActions)"]
        Controller <-->|"Read/Update"| Store[("Global State Store (Zustand)")]
        Controller -->|"Assemble Context Prompt"| AIService["Frontend AI Service (aiService)"]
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

为了让抽象架构与真实可运行原型建立对应关系，本章同时保留主界面截图作为界面锚点。该图展示了剧情主视口、选项/自由输入区、状态面板与多媒体区域在同一运行时中的并置关系，为后续解释“交互控制层—状态容器—多模态输出”的分层设计提供直观参照。真实运行界面如 Figure 4-2 所示。

![Figure 4-2 Main Runtime Interface](images_en/game-main-ui+en.png)
*Figure 4-2. Main game runtime interface and state panels (existing project screenshot).*

核心请求链路遵循“玩家输入→结构化推理→状态更新→多模态回放”的时序范式。每轮先由文本模型生成叙事与结构化状态更新，再由图像链路产出当轮场景，最后以当轮图像作为视频首帧触发视频任务并轮询结果。该链路通过异步与降级策略避免高时延阻塞主交互线程，确保章节回合可持续推进。链路级时序关系如 Figure 4-3 所示。

```mermaid
flowchart TD
    Start(["Receive Player Input (Option / Free Text)"]) --> Assemble["Assemble Context (History + Player State + World Rules)"]
    Assemble --> PromptGen["Generate Structured Prompt (gamePrompts)"]
    PromptGen --> LLMCall{"Call LLM (aiService)"}
    
    LLMCall -->|"Success"| Parse["Parse Returned JSON Data"]
    LLMCall -->|"Failure/Timeout"| Retry["Retry Strategy / Error Notice"]
    Retry --> LLMCall
    
    Parse --> Extract["Extract: Narrative, Options, State Updates (HP/Items), Storyboard Prompts"]
    Extract --> UpdateStore["Update Global State Store (Zustand gameStore)"]
    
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
*Figure 4-3. Core interaction workflow from structured prompting to multimodal completion and graceful fallback.*

## 4.2 Design Rationale, Technologies, and Core Mechanisms
技术栈层面，系统采用 Next.js + TypeScript 作为全栈承载框架，以统一前后端工程边界与部署路径；状态管理采用集中式 Store 以保证章节推进与物品状态更新一致。这里的技术选型并非单纯出于开发便利，而是服务于研究对象本身：只有当前后端边界、状态更新路径与日志字段语义能够保持统一时，后文关于稳定性、可恢复性与可观测性的论证才具备可追踪基础。模型层面采用多模型编排策略：文本推理负责剧情推进与结构化输出，图像模型负责场景可视化，视频模型负责动态镜头扩展。这样的分工使“叙事主线生成”和“多模态资产补全”既相互关联又不会在同一同步链路中彼此阻塞。

在机制层，动态记忆流是本章最核心的设计。为了降低长对话导致的上下文漂移，系统将历史交互拆分为原子事件并进行检索回注。其核心不是简单拼接历史，而是通过启发式选择关键记忆，以在有限上下文预算内保持剧情与角色一致性。具体而言，记忆回注采用三因素协同机制：第一因素是新鲜度，优先保留最近事件以维护短期语境；第二因素是相关度，通过语义相似度召回与当前决策最相关的历史片段；第三因素是重要性，对关键剧情节点赋予更高权重，避免被高频但低价值对话稀释。三者共同决定最终回注上下文，形成可解释、可复核的上下文控制路径。

## 4.3 Data Manipulation Techniques
数据处理遵循“采集—标准化—检索—回注—审计”闭环。采集阶段将每轮输入、模型输出、状态更新与异常事件统一为结构化记录；标准化阶段将非结构化文本映射为可索引字段，便于后续检索与分析；检索阶段根据新鲜度、相关度与重要性生成候选集；回注阶段将候选片段压缩后注入提示上下文；审计阶段通过 trace/request 字段串联端到端链路，支持结果复盘与失败定位。该处理流程确保数据既服务实时推理，也服务实验复现。

在多模态数据处理上，系统将文本、图像、视频结果统一映射到同一回合语义坐标。文本负责“语义主线”，图像负责“场景锚点”，视频负责“时间扩展”；三者通过回合编号与状态快照绑定，避免跨回合错配。若图像或视频链路失败，系统触发平滑降级并保留主线推进，防止回合中断导致的体验断裂。

## 4.4 System Mechanisms and Layered Realization
从系统实现机制看，整套方案可分为四个层次。第一层是交互控制层，负责接收玩家输入并驱动回合状态迁移；第二层是服务编排层，负责封装文本、图像、视频调用与错误处理；第三层是路由与代理层，负责统一外部模型请求入口与鉴权边界；第四层是日志与追踪层，负责链路审计、异常归因与实验复核。这样的分层并不是为了展示代码组织得多么整齐，而是为了让“叙事逻辑、模型能力与工程鲁棒性”彼此解耦，从而使后文对异常恢复、性能瓶颈和策略收益的分析能够明确落到具体层次。

如果从可用界面视角进一步拆解实现，可以看到系统实际围绕三个核心交互区组织：剧情与多媒体输出区、自由输入与候选选项区，以及状态与物品栏区。前端并不是简单展示文本，而是在同一屏幕内完成“生成结果呈现—玩家行动输入—状态回写”闭环。界面功能解析如 Figure 4-4 所示。

```mermaid
graph TD
    subgraph Web_Frontend ["Web Frontend Layout (UI/UX Wireframe)"]
        direction TB
        subgraph Area_C ["Area C: Status and Inventory Panel (Memory-Aware State Display)"]
            C1["HP: 80/100 | Rule: Stay Quiet"]
            C2["Inventory: [Torch, Iron Key]"]
        end
        subgraph Area_A ["Area A: Narrative Main Viewport (Core AI Output Zone)"]
            A1["Multimedia Display: Dynamically Generated Scene Images/Videos"]
            A2["AI Narrative: You arrive in a dark basement, facing a tightly closed wooden door..."]
        end
        subgraph Area_B ["Area B: Free Interaction Zone (High-Freedom Input)"]
            B1["Option 1: Search for a Key"]
            B2["Option 2: Knock and Ask"]
            B3["Free Text Input: 'I won't follow the script—I want to break the door open!'"]
        end
        Area_C ~~~ Area_A
        Area_A ~~~ Area_B
    end
```
*Figure 4-4. UI/UX wireframe showing the narrative viewport, free interaction area, and state panels.*

关键流程上，系统在单回合内优先保证叙事反馈速度，再补全视觉资产；在多回合上优先保证状态一致，再优化生成质量。这种“先可用、后增强”的实现策略与论文方法章中的实用主义研究哲学一致，确保系统在真实 API 波动条件下仍具备可运行性与可解释性。动态记忆流检索流程如 Figure 4-5 所示。

```mermaid
flowchart TD
    A["Player Input (round t)"] --> B["Memory Stream Update<br>(memory_stream_db)"]
    B --> C["Context Partitioning"]
    
    C -- "slice(-15)" --> D["Recent Context<br>(Top 15 latest events)"]
    C -- "remaining" --> E["Historical Candidates"]
    
    E --> F["Heuristic Scoring<br>(relevance + recency + role weight)"]
    F --> G["Top-K Filter<br>(Top 5 scored events)"]
    
    G --> G1["Chronological Sort"]
    
    D --> H["Context Injection<br>(LLM prompt assembly)"]
    G1 --> H
    
    H --> I["Text Generation + State Update"]
    I --> J["Image / Video Async Pipeline"]
    I --> K["Trace Logging & Audit"]
```
*Figure 4-5. Dynamic memory flow retrieval with recency, relevance, and importance weighting.*

## 4.5 Figure Integration Note
本章图像资产按“真实截图 + 设计图 + 机制图”三类组织，其作用不是装饰排版，而是为不同层次的论证提供可视锚点。Figure 4-1 用于说明系统整体架构，Figure 4-2 对应真实运行界面，Figure 4-3 展示核心交互工作流，Figure 4-4 展示 UI/UX 结构，Figure 4-5 则对应动态记忆流检索机制。这样的组合使本章能够在“系统整体是什么”“关键回合如何运作”“核心机制如何控制上下文”三个层次上形成连续论证。后续排版时仍建议优先使用 16:9 高清图或矢量图，以保证学术文档中的可读性与印刷质量。
