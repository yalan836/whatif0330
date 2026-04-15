# 04 System Design

## 4.1 Theory-to-Design Mapping
文献调研显示，`Cavazza` 强调角色驱动互动叙事中的角色一致性与可行动机[6]，`Riedl and Young` 强调 plot 与 character 之间的平衡[7]，`Campbell` 提供了章节推进与关键转折的结构性理解[8]，而 `Mateas and Stern` 则强调互动戏剧中玩家输入、角色反应与戏剧张力之间的动态耦合[9]。因此，本文并将这些理论压缩为系统中的状态字段、规则边界、因果追踪和多轮回合约束，使叙事控制能够在真实 Web 工程环境中持续执行。

*Table 4-1. Theory-to-design mapping from interactive narrative literature to system-level constraints.*

| narrative element | theoretical basis | system-level realization |
|---|---|---|
| Character consistency | role-driven interactive storytelling [6][9] | 角色身份、关系、物品与关键条件被保存为结构化状态；模型输出后的事实提交以状态容器为准，避免自由叙事反向改写角色设定 |
| Plot-character balance | narrative planning [7] | 剧情推进由文本模型生成，但状态更新、选项生成和规则检查共同约束角色能做什么、不能做什么 |
| Chapter progression and dramatic beats | classical narrative structure [8] | 章节化回合推进、关键任务目标与条件触发共同形成“阶段推进”边界，避免长对话完全失去结构收束 |
| Player agency under constraints | interactive drama and player intervention [6][9] | 玩家可以通过自由输入或选项改变行动路径，但系统仍通过世界规则、状态快照和历史回注维持可执行边界 |
| Causal continuity | narrative planning and dramatic coherence [7][9] | 历史事件以消息流形式保存，并在回合生成前进行选择性回注，使后续回答能追踪原因、结果与前置条件 |

## 4.2 System Architecture and Design
本文采用前后端协同的 Web 应用工程架构：前端负责交互编排与状态呈现，后端负责模型路由、任务编排与日志追踪。玩家动作首先进入前端控制层并被规范化为可执行请求，随后由服务层将请求分发至文本、图像、视频三条能力链路。该架构的关键在于多轮交互中的可持续性，包括状态一致性、失败可恢复性与链路可观测性。为保证回合推进连续，系统采用“文本先返回、图像后补齐、视频异步轮询”的分层反馈机制，使用户在高延迟生成任务下仍可维持交互节奏。
整体架构示意如 Figure 4-1 所示[23]。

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

## 4.3 Design Rationale and Technology Choices
技术栈层面，系统采用 Next.js + TypeScript 作为全栈承载框架，以统一前后端工程边界与部署路径；状态管理采用集中式 Store，以保证章节推进、物品状态和运行时事实在同一状态容器中保持一致。上述选型的意义并不在于追求框架新颖性，而在于为后文关于稳定性、可恢复性与可观测性的论证提供统一、可追踪的工程基础。

在能力组织上，系统采用文本、图像、视频分工明确的多模型编排策略：文本链路负责剧情推进与结构化输出，图像链路负责场景可视化，视频链路负责动态镜头扩展。这种拆分的核心理由是将高时延多模态任务与文本主链路解耦，避免图像和视频生成阻塞叙事推进；与此同时，集中状态容器与结构化日志也使状态约束、异常恢复与结果复盘能够在同一工程边界内被持续追踪。

## 4.4 Data Manipulation Techniques
### 4.4.1 Acquisition
在数据获取阶段，系统将多轮交互中的用户输入、模型输出、状态变化与异常事件统一记录为可回溯的消息流和结构化日志。对记忆治理而言，直接进入处理链的原始数据包括最近窗口中的即时上下文、较早历史中的候选记忆片段，以及生成前必须显式注入的状态快照。通过这种采集方式，后续排序与筛选面对的是统一格式的历史事件，而非分散的自然语言片段。

### 4.4.2 The Manipulation: Scoring and Sorting
在处理阶段，系统首先对候选记忆进行加权评分，再根据得分进行筛选。其抽象形式可写为：

$$
\mathrm{score}(h) = w_1 \cdot \mathrm{rel}(h,q) + w_2 \cdot \mathrm{rec}(h) + w_3 \cdot \mathrm{role}(h)
$$

其中，$\mathrm{score}(h)$ 表示候选历史消息 $h$ 的最终分值；$\mathrm{rel}(h,q)$ 表示候选消息与当前查询 $q$ 之间的相关性，在当前实现中以 token overlap 近似计算；$\mathrm{rec}(h)$ 表示候选消息在时间序列中的新近度；$\mathrm{role}(h)$ 表示基于消息角色的附加权重，用于区分 `assistant`、`user` 与 `system` 消息对后续生成的不同影响。系统据此对候选记忆按分值降序排列，在固定预算下保留少量高分片段；随后再按原始时间顺序重排，以避免仅凭分值筛选造成叙事时序断裂。

### 4.4.3 Output
处理阶段的输出不是单一分数，而是一个供生成阶段直接使用的上下文包：其中包含被筛出的历史片段、固定最近窗口以及前置状态快照。换言之，输出结果的目标不是简单“找回更多历史”，而是在有限上下文预算下，把最可能影响后续事实、规则、状态与因果判断的证据组织为最终输入，并交给后续文本生成链路使用。

## 4.5 Code Explanation
### 4.5.1 Pseudocode of the Memory-Selection Pipeline
为说明上述公式如何转化为真实运行流程，Figure 4-2 将核心逻辑流压缩为一条从上下文组装、状态约束、结构化校验到多模态异步回填的执行链。

![Figure 4-2. Logic flow of state-priority prompting, structured validation, and asynchronous multimodal fill-back.](../images/Figure%204-2.%20Logic%20flow%20of%20state-priority%20prompting,%20structured%20validation,%20and%20asynchronous%20multimodal%20fill-back.png)
*Figure 4-2. Logic flow of state-priority prompting, structured validation, and asynchronous multimodal fill-back.*

对应的伪代码可概括为：

```text
Algorithm 4-1 Memory Selection and Runtime Commit
Require:
    M: Array<Message>              // complete message stream
    q: Message                     // latest user query
    X: HashMap<String, Any>        // current state snapshot
    L: Integer                     // recent-window size
    K: Integer                     // recall budget
Ensure:
    C: Array<Message | StateSnapshot>
    U: HashMap<String, Any>        // validated structured runtime updates

R_recent <- last L messages of M
H <- remaining historical messages
Scored <- empty Array<HashMap{message: Message, score: Float}>

for each h in H do
    r <- ComputeRelevance(h, q)
    i <- ComputeRecency(h)
    s <- ComputeRoleWeight(h)
    score <- w1 * r + w2 * i + w3 * s
    append {message: h, score: score} to Scored
end for

sort Scored by score in descending order
Selected <- TopK(Scored, K)
sort Selected by message.timestamp in ascending order
C <- ComposeContext(X, Selected, R_recent)

y <- CallTextModel(C)
U <- ParseStructuredOutput(y)

// validate rule-constrained state transitions before commit,
// e.g., whether the character can move to the target node and
// whether referenced inventory items or map objects already exist
if Validate(U, X) then
    Commit(U)
    LaunchAsyncImageVideoGeneration()
    FillBackStoryboardMedia()
else
    RejectOrRollbackToPreviousValidState()
end if
```

复杂度说明：设历史候选数为 `N = |H|`，召回上限为 `K`。评分遍历为 `O(N)`；按分数排序为 `O(N log N)`；取 Top-`K` 后按时间重排为 `O(K log K)`。因此，记忆选择主流程的时间复杂度为 `O(N log N + K log K)`，当 `K << N` 时可近似视为 `O(N log N)`；额外空间复杂度为 `O(N)`。外部模型调用与多模态异步回填的网络等待时间不计入上述算法复杂度。

在逻辑层面，该流程意味着：输入消息流后，系统先划分最近窗口与候选历史；再对候选历史计算分值、执行降序排序并保留前 $K$ 条；随后按时间顺序重排，并与状态快照、最近窗口共同组成最终上下文。文本模型返回后，系统只解析并提交通过校验的结构化状态增量，而图像与视频链路则以异步方式回填到同一轮的分镜记录中。

### 4.5.2 Mapping from Formula to Implementation
在实现层，评分公式对应到 `app/api/ai/text/route.ts` 中的 `computeImportanceScore()`：该函数把 token overlap、时间位置和角色权重组合为候选记忆的最终分值。随后，`buildMessagesByExperiment()` 负责执行最近窗口切分、候选历史评分、Top-K 筛选以及最终上下文拼接，因此该函数承担了从理论公式到运行时输入组织的关键桥接作用。就实验命名而言，本文的 `Proposed` 正是这一路“加权评分排序”的启发式动态记忆流，而不是独立的向量检索分支。

同一文件中还保留了 `selectEmbeddingRelevantMessages()` 与 `computeCosineSimilarity()`，用于实现基于向量表示的语义检索路径；该路径在本文中对应的是 `Baseline C` 对照组。这意味着代码层并不是只有一种记忆处理策略，而是同时包含“加权评分排序”与“语义相似检索”两类路径：前者构成本文方法本体，后者作为实验中的 embedding baseline 保留，从而使论文中的处理公式和对照机制都能在实际实现中找到明确落点。

### 4.5.3 State Commit and Multimodal Fill-back
在状态提交与结果回填层，`src/hooks/useGameActions.ts` 负责把结构化输出写入运行时状态：文本返回后，系统通过 `setGameState(...)` 与 `setOptions(...)` 提交世界规则、地图节点、当前位置和历史记录，而不是直接从自由叙事文本反向推断系统事实。与之对应，`src/store/gameStore.ts` 提供了统一的运行时状态容器，使库存、章节、地图、物理状态与 `storyboard` 在同一事实来源中被维护。

多模态部分同样在 `src/hooks/useGameActions.ts` 中完成，但其实现并不是将异步结果直接写回“当前回合”的全局状态，而是先为每一轮创建带唯一标识的 `storyboard` 项，再把图像生成与视频轮询的结果定点回填到对应分镜。换言之，异步链路的局部提交单元是分镜记录而非整棵运行时状态树；文本主链路在结构化状态增量被提交后即可继续推进，图像与视频则作为后台任务补齐历史媒体资产。

为避免高时延任务在后续回合已经开始后发生乱序覆盖，系统进一步采用会话失效与回合级视觉约束。旧会话中尚未完成的媒体任务在重开、重织或新局启动后失去前台写权限；异步结果返回时，即使仍可补写其所属分镜，也只有当前激活回合的结果才允许更新 `currentImage` 或 `currentVideo`。因此，Turn N 的视频若在 Turn N+2 之后才返回，它至多补齐 Turn N 的历史分镜，而不会回写后续回合的前台视觉状态。

据此，本文所谓 Asynchronous Fill-back 应被理解为一种面向前端叙事状态机的轻量级时序隔离机制：其目标不是提供数据库意义上的强事务并发控制，而是在不阻塞文本推进的前提下，将异步媒体结果约束在正确分镜位置，并降低其对前台状态造成乱序覆盖的风险。由此，第四章提出的“状态优先、文本先行、多模态异步补齐”并非抽象原则，而是在具体模块、状态边界与失效条件层面被明确实现的运行逻辑。
