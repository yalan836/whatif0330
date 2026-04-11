# 04 System Design

## 4.1 System Architecture and Design
本文采用前后端协同的 Web 应用工程架构：前端负责交互编排与状态呈现，后端负责模型路由、任务编排与日志追踪。玩家动作首先进入前端控制层并被规范化为可执行请求，随后由服务层将请求分发至文本、图像、视频三条能力链路。该架构的关键在于多轮交互中的可持续性，包括状态一致性、失败可恢复性与链路可观测性。为保证回合推进连续，系统采用“文本先返回、图像后补齐、视频异步轮询”的分层反馈机制，使用户在高延迟生成任务下仍可维持交互节奏。该取舍与“尾延迟主导整体体验”的工程认识一致，也构成了后文评估系统主链路稳定性的结构前提。整体架构示意如 Figure 4-1 所示[23]。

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

为了让抽象架构与真实可运行原型建立对应关系，本章同时保留主界面截图作为界面锚点。该图对应 `MainGameUI.tsx` 中真实存在的运行时组合：剧情主视口由 `history` 渲染，选项与自由输入区承接 `options` 和 `handleAction()`，状态面板、库存、地图与物理状态则直接读取 `Zustand gameStore` 中的结构化字段。因此，Figure 4-2 的作用是把“叙事反馈—状态回写—交互输入”三者在同一屏幕中的耦合关系可视化，为后续解释系统中的单一事实来源与状态回写路径提供证据锚点。真实运行界面如 Figure 4-2 所示。

![Figure 4-2 Main Runtime Interface](images_en/game-main-ui+en.png)
*Figure 4-2. Runtime interface mapped to narrative history, player input, and store-driven state panels in the implemented `MainGameUI`.*

核心请求链路遵循“玩家输入→结构化推理→状态更新→多模态回放”的时序范式。每轮先由文本模型生成叙事与结构化状态更新，再由图像链路产出当轮场景，最后以当轮图像作为视频首帧触发视频任务并轮询结果。该链路通过异步与降级策略避免高时延阻塞主交互线程，确保章节回合可持续推进。链路级时序关系如 Figure 4-3 所示。

```mermaid
flowchart TD
    Start(["Receive Player Input (Option / Free Text)"]) --> Assemble["Assemble Context (History + Player State + World Rules)"]
    Assemble --> StatePriority["Inject Structured State Snapshot<br/>(systemInstruction before recalled history)"]
    StatePriority --> PromptGen["Generate Structured Prompt (gamePrompts)"]
    PromptGen --> LLMCall{"Call LLM (aiService)"}
    
    LLMCall -->|"Success"| Parse["Parse Returned JSON Data"]
    LLMCall -->|"Failure/Timeout"| Retry["Retry Strategy / Error Notice"]
    Retry --> LLMCall
    
    Parse --> Extract["Extract: Narrative, Options, State Updates (HP/Items), Storyboard Prompts"]
    Extract --> Validate["State Validation & Arbitration<br/>(check structured update before commit)"]
    Validate --> UpdateStore["Update Global State Store (Zustand gameStore)"]
    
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
技术栈层面，系统采用 Next.js + TypeScript 作为全栈承载框架，以统一前后端工程边界与部署路径；状态管理采用集中式 Store 以保证章节推进与物品状态更新一致。上述技术选型服务于研究对象本身：只有当前后端边界、状态更新路径与日志字段语义能够保持统一，后文关于稳定性、可恢复性与可观测性的论证才具备可追踪基础。模型层面采用多模型编排策略：文本推理负责剧情推进与结构化输出，图像模型负责场景可视化，视频模型负责动态镜头扩展。这样的分工使“叙事主线生成”和“多模态资产补全”既相互关联又不会在同一同步链路中彼此阻塞。

在机制层，动态记忆流是本章最核心的设计。为了降低长对话导致的上下文漂移，系统将历史交互拆分为原子事件并进行检索回注。其核心不在于通过启发式选择关键记忆，以在有限上下文预算内保持剧情与角色一致性。需要强调的是，当前项目中的“记忆检索”并非基于 embedding 的语义向量检索，而是一个轻量、可审计的启发式排序过程。对候选历史消息 $m_i$，系统按如下公式计算得分：

$$
Score(q, m_i) = 0.6 \cdot Rel(q, m_i) + 0.25 \cdot Recency(i) + 0.15 \cdot RoleWeight(m_i)
$$

其中，$q$ 表示当前用户输入；$Rel(q, m_i)$ 是当前输入与历史消息之间的 token overlap 比例；$Recency(i)$ 是候选消息在线性序列位置上的归一化索引；$RoleWeight(m_i)$ 由消息角色决定，当前实现中 `assistant=0.55`、`user=0.7`、`system=0.25`。因此，本文前文所概括的“重要性”在当前项目阶段并未实现为独立学习得到的重要性分数，而是更准确地落为一种 role-aware heuristic weighting：它结合角色类型与上下文位置，对更可能影响当前决策的历史片段赋予更高优先级。

这一设计是对于当前系统在工程约束下的有意取舍。其一，本文的方法本体运行在实时文本主链路中，首要目标是维持回合级响应速度与交互节奏；若把通用向量检索作为默认路径，则需要引入额外表示生成与相似度计算，这更适合作为独立对照基线而非主链路默认机制。其二，当前互动叙事场景高度依赖物品名、地点名、章节状态、规则字段与角色约束等结构化术语，在许多关键回合中，局部词面重合并不是缺陷，而是保证状态精确召回的一种有效偏置。其三，当前排序机制由词面相关性、时间邻近性与角色先验三类信号构成，可直接映射为可解释分数，便于日志审计、失败分析与后续消融对照。基于这些原因，本文将通用向量检索保留为 `Baseline C` 的实验参照，而将当前轻量、可审计的实时排序机制保留为系统默认的上下文治理策略。

同样需要说明的是，上述权重并非来自已经完成的全局参数最优化，但也并非无约束设定。为避免将该组合完全建立在经验判断上，本文补充进行了一个最小规模的权重敏感性分析（见 Appendix F）：在相同 `40` 轮协议下，对当前配置、两个邻近系数组合以及一组角色先验调整配置各取 `10` 个样本进行比较。结果显示，当前配置的剧情连贯性均值为 `4.70`，两组邻近系数组合均为 `5.00`，差异处于边界显著水平（均 `p = 0.050`）；而当用户与 assistant 的角色先验被简单拉平后，连贯性与角色保持度均下降至 `4.10`。这表明：线性系数的局部微调会带来一定波动，但“保留角色区分而非简单平置”的设计并非任意设定。基于此，本文不将 `0.6 / 0.25 / 0.15` 及当前角色先验宣称为全局最优解，而将其界定为原型阶段一个可解释、可复现、并经最小敏感性分析证明具有工程合理性的工作点；更系统的参数寻优与权重学习仍留待未来工作。与之相对，Baseline B 仅按关键词包含关系截取少量历史片段，而 Proposed 则在候选消息上执行上述排序与 Top-K 选择。这样的写法既保留了机制可解释性，也与当前仓库中的真实实现保持一致。

## 4.3 Data Manipulation Techniques
数据处理遵循“采集—标准化—检索—回注—审计”闭环。采集阶段将每轮输入、模型输出、状态更新与异常事件统一为结构化记录；标准化阶段将非结构化文本映射为可索引字段，便于后续检索与分析；检索阶段基于词面相关性、时间邻近性与角色先验信号生成候选优先级；回注阶段将候选片段压缩后注入提示上下文；审计阶段通过请求级追踪标识串联端到端链路，支持结果复盘与失败定位。该处理流程确保数据既服务实时推理，也服务实验复现。

在多模态数据处理上，系统将文本、图像、视频结果统一映射到同一回合语义坐标。文本负责“语义主线”，图像负责“场景锚点”，视频负责“时间扩展”；三者通过回合编号与状态快照绑定，避免跨回合错配。若图像或视频链路失败，系统触发平滑降级并保留主线推进，防止回合中断导致的体验断裂。

## 4.4 System Mechanisms and Layered Realization
从系统实现机制看，整套方案可分为四个层次。第一层是交互控制层，负责接收玩家输入并驱动回合状态迁移；第二层是服务编排层，负责封装文本、图像、视频调用与错误处理；第三层是路由与代理层，负责统一外部模型请求入口与鉴权边界；第四层是日志与追踪层，负责链路审计、异常归因与实验复核。上述分层的目的，在于实现“叙事逻辑、模型能力与工程鲁棒性”的物理与逻辑解耦，从而使后文对异常恢复、性能瓶颈和策略收益的分析能够明确落到具体层次。

在上述分层之外，还需要明确一个工程上更关键的裁决原则：系统的唯一事实来源不是检索出的历史片段，也不是模型生成的自由叙事文本，而是结构化运行时状态。换言之，历史上下文机制的职责是为模型提供回忆线索，帮助其维持跨回合连续性；状态容器的职责则是保存当前回合结束后真正可执行的事实结果，如角色状态、物品持有、位置、环境与物理条件等。当前链路中，这一优先级关系体现在两个环节：其一，在生成前将关键结构化状态以前置约束形式注入模型上下文，以降低输出与现态冲突的概率；其二，在生成后仅将经过结构化解析的状态更新提交为系统事实，再由界面据此完成渲染。因此，当历史回忆与当前状态发生冲突时，系统必须以结构化状态为准：上下文机制可以影响叙事生成，但不能越权覆盖已提交的系统事实。

对于 Figure 4-3 中的“State Validation & Arbitration”节点，其核心抽象可以概括为一项基本原则：结构化状态优先于叙事文本（Structured State > Narrative Text）。即结构化状态是系统可执行事实的唯一依据，而叙事文本仅为模型生成的可视化结果。为防止底层的状态事实被大模型的发散叙事污染，该节点确立了一个明确的裁决边界，并落地为两项核心工程动作：
前置约束（生成前）：将关键状态作为条件前置，降低模型输出与当前事实冲突的概率。
单向解析（生成后）：坚持“先解析、后提交”，即严格从结构化输出中提取状态更新并写入系统，绝对禁止从自由叙事文本中反向推断或覆写世界事实。
该仲裁机制的实际运行逻辑可通过一个具体场景来说明：假设模型在叙事中生成了“你捡起了地上的红宝石”，但结构化状态判定当前位置并无此物。在这种情况下，系统并不会对这段非法叙事实施彻底的回滚拦截。相反，由于文本一旦返回便会进入前端界面，系统可能会先展示该文本，但仲裁节点会拦截相应的非法状态更新，并将规则冲突转化为显式的 UI 提示。

关键流程上，系统在单回合内优先保证叙事反馈速度，再补全视觉资产；在多回合上优先保证状态一致，再优化生成质量。这种“先可用、后增强”的实现策略确保系统在真实 API 波动条件下仍具备可运行性与可解释性。需要再次强调的是，状态一致性的实现依赖结构化状态容器对系统事实的统一持有与提交，而动态记忆流只作为生成前的历史增强模块存在。动态记忆流检索流程如 Figure 4-4 所示。

```mermaid
flowchart TD
    A["Player Input (round t)"] --> B["Memory Stream Update<br>(memory_stream_db)"]
    B --> C["Context Partitioning"]
    
    C -- "slice(-15)" --> D["Recent Context<br>(Top 15 latest events)"]
    C -- "remaining" --> E["Historical Candidates"]
    
    E --> F["Heuristic Scoring<br/>(token overlap + linear recency + role weight)"]
    F --> G["Top-K Filter<br>(Top 5 scored events)"]
    
    G --> G1["Chronological Sort"]
    
    D --> H["Context Injection<br>(LLM prompt assembly)"]
    G1 --> H
    
    H --> I["Text Generation + State Update"]
    I --> J["Image / Video Async Pipeline"]
    I --> K["Trace Logging & Audit"]
```
*Figure 4-4. Dynamic memory flow retrieval with token-overlap relevance, linear recency, and role-aware weighting.*
