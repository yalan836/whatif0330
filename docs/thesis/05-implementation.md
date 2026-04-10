# 05 Implementation

## 5.1 Implementation Details
本章聚焦“设计如何落地为可运行系统”。前一章给出的系统设计如果不能落到真实可运行、可追踪、可验证的实现上，那么后文关于稳定性、上下文治理与恢复机制的讨论就难以成立。因此，本研究的实现对象并非停留在概念验证层，而是已经形成了可运行原型，并经历多轮联调、问题修复与回归复测。实现流程从模型配置开始：用户在配置界面填写文本、图像、视频模型参数后，前端首先进行基础校验并写入运行时配置，再进入交互主循环。每一轮交互中，控制层先接收玩家输入并触发文本链路，优先获取叙事文本与结构化状态更新，以确保用户在高时延场景下仍能快速看到可读反馈；随后系统异步触发图像与视频链路，分别生成当轮场景与镜头资产，并在后台完成轮询与回填。该实现策略将“首响应速度”与“多模态完整性”解耦，优先保证叙事反馈连续，再逐步补全多模态资产，避免视频任务阻塞主交互。

![Figure 5-2 Configuration Entry Interface](images_en/setup-api-config+en.png)
*Figure 5-2. Configuration entry interface for text, image, and video model setup before runtime validation.*

在状态与数据落地方面，系统将每轮输入、模型输出、状态变化、失败分支和恢复路径写入统一日志口径，并通过 trace/request 字段串联前后端事件，支撑回放分析与实验复核。动态记忆流机制在实现层通过“事件写入—候选检索—上下文回注”闭环接入文本推理链路，使系统在长回合下不依赖全量历史拼接，而是优先保留近期关键事件并召回高相关历史记忆，从而缓解上下文膨胀与叙事漂移。整个实现流水线如 Figure 5-1 所示，它对应的是从运行配置、交互主循环到日志与可观测性的最小实现闭环，而非所有异常分支的全量展开。为了证明异步多模态链路并非概念描述，Listing 5-1 给出了项目中视频轮询的精简 TypeScript 实现。该代码对应 `generateVideo()` 与 `useGameActions()` 的真实组合逻辑：文本结果先返回，前端立即写入 storyboard placeholder；随后后台每 5 秒轮询视频任务状态，成功后再把 `videoUrl` 回填到当前 storyboard 项，从而避免视频生成阻塞主交互。

```ts
const newStoryboardItem = {
  chapter: currentState.currentChapter,
  step: currentState.currentStep,
  text: data.narrative,
  videoUrl: apiSettings.videoApiKey ? 'pending' : undefined,
}

setGameState(prev => ({
  ...prev,
  storyboard: [...prev.storyboard, newStoryboardItem],
}))

async function generateVideo(settings: ApiSettings, prompt: string, startImageUrl?: string) {
  const createRes = await fetch("/api/doubao/proxy", { method: "POST", body: JSON.stringify(...) })
  const createData = await createRes.json()
  const taskId = createData.id || createData.data?.id

  let attempts = 0
  while (attempts < 120) {
    attempts++
    await new Promise(resolve => setTimeout(resolve, 5000))
    const pollRes = await fetch(`/api/doubao/proxy?baseUrl=${encodeURIComponent(...taskId...)}`)
    const pollData = await pollRes.json()
    const status = (pollData.status || pollData.data?.status || "").toLowerCase()

    if ((status === "succeeded" || status === "completed") && pollData.content?.[0]?.video_url?.url) {
      return pollData.content[0].video_url.url
    }
  }

  throw new Error("Video generation timed out")
}
```

如果继续追问“长上下文治理的核心机制究竟如何落地”，则仅展示视频轮询仍然不够。对本文真正关键的是：系统如何在一个可能持续增长的历史消息数组中，以足够轻量的方式完成记忆打分与 Top-K 过滤。为此，项目将该逻辑直接实现于文本路由层，而不是额外引入默认 embedding 请求。Listing 5-2 展示了当前 `proposed` 路径的精简执行逻辑：系统先对文本做轻量正则切分，再对 `candidateHistorical` 做单次遍历打分，最后排序并截取 Top-K 候选。这里的 token overlap 不依赖独立分词库，而是通过小写化、去标点和空白切分形成轻量 token 集合；其工程意义在于避免在默认文本主链路中引入额外网络往返。与此同时，候选范围本身已经被 `contextLimit` 与 `ragLimit` 约束到有限集合，因此该过程虽然包含遍历与排序，但不会像 embedding-based retrieval 那样把额外外部调用压入每一轮文本交互的事件循环关键路径。

```ts
function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1)
}

function computeImportanceScore(message: Message, lastUserMessage: Message | undefined, totalMessages: number, index: number) {
  if (!lastUserMessage) return 0
  const messageTokens = new Set(tokenize(message.content))
  const userTokens = tokenize(lastUserMessage.content)
  const overlap = userTokens.filter((token) => messageTokens.has(token)).length
  const relevance = userTokens.length > 0 ? overlap / userTokens.length : 0
  const recency = totalMessages > 1 ? index / (totalMessages - 1) : 1
  const roleWeight = message.role === "assistant" ? 0.55 : message.role === "user" ? 0.7 : 0.25
  return relevance * 0.6 + recency * 0.25 + roleWeight * 0.15
}

const scored = candidateHistorical
  .map((message, index) => ({
    message,
    score: computeImportanceScore(message, lastUserMessage, candidateHistorical.length, index),
  }))
  .sort((a, b) => b.score - a.score)
  .slice(0, safeRagLimit)
  .sort((a, b) => a.message.timestamp - b.message.timestamp)
  .map((item) => item.message)
```

```mermaid
flowchart TD
    A["Model Config Input"] --> B["Frontend Validation & Runtime Setup"]
    
    subgraph Sync_Loop ["Sync Interaction Loop (Low Latency)"]
        B --> C["Player Action Submission"]
        C --> I1["Event Write<br>(Player Input)"]
        I1 --> J["Heuristic Retrieval & Context Injection"]
        J --> D["Text Generation & Structured State Update"]
        D --> E["Immediate Narrative Render"]
        D --> I2["Event Write<br>(Model Output & State)"]
    end
    
    subgraph Async_Pipeline ["Async Multimodal Pipeline (High Fidelity)"]
        D -- "Triggers Async" --> F["Async Image Generation"]
        F --> G["Async Video Task + Polling"]
        G --> H["Storyboard / Review Asset Update"]
    end
    
    subgraph Observability ["Observability & Audit"]
        K["Trace & Request Logging<br>(Logger.logInteraction)"]
    end
    
    D -.->|Log| K
    F -.->|Log| K
    G -.->|Log| K
```
*Figure 5-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.*

实现完成后的回顾旅程界面则承接了前述异步多模态链路的最终产物：系统在结局后汇总分镜、图像与拼接后的视频结果，使用户能够对整段互动过程进行回放与复查。该界面既是产品交付结果，也是验证“多模态资产确已完成回填”的直接证据。实际回顾页如 Figure 5-3 所示。

![Figure 5-3 Review Journey Interface](images_en/review-journey+en.png)
*Figure 5-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.*

如果进一步放大到单回合实现层，可以看到系统不是简单地“发请求—等结果”，而是围绕玩家输入、状态更新与界面反馈构成一条短闭环。单回合时序如 Figure 5-4 所示。

```mermaid
sequenceDiagram
    participant Player as Player
    participant UI as Frontend UI
    participant AI as AI Engine
    participant State as Global State Store

    Player->>UI: Enter custom action: "Use a torch to ignite the mysterious vines in the cave"
    UI->>AI: Submit action & current environment context
    
    Note over AI: Combine environment "damp cave" and item "torch"<br>to infer physical logic and narrative progression
    
    AI-->>UI: Return narrative: "The vines ignite, revealing a hidden passage, but the thick smoke injures you."
    AI->>State: Emit state update command
    State-->>UI: Update state: HP -5, remove item "torch"
    
    Note over UI: Highlight on UI:<br>key generated text and state changes
    
    UI->>Player: Display dynamic scene visuals and updated status panels
```
*Figure 5-4. Single-turn interaction sequence from player action to state update and UI feedback.*

在更细的工程解释层面，系统还需要把“用户看到的自然语言结果”稳定映射回可验证的结构化状态。也就是说，界面上看到的一句剧情文本，背后对应的是 Prompt 上下文、JSON 结构与状态字段更新，而不是不可追踪的聊天输出。该对应关系如 Figure 5-5 所示。这里需要强调的不是“事后把 LLM 输出归纳成某种 schema”，而是系统在生成前已经通过 Prompt 中的严格 JSON 结构与 TypeScript 类型边界前置定义了结构化输出接口，并要求模型以此作为返回格式。

```mermaid
graph TD
    subgraph UserView ["Top Section: Player-Facing Frontend View"]
        direction TB
        U1["Web UI Text: 'You obtained a rusty iron sword'"]
        U2["UI Dynamic Feedback: Rusty sword icon highlights and flies into Area C inventory"]
        U1 ~~~ U2
    end

    subgraph BackendView ["Bottom Section: Backend Engineering State (Behind the Scenes)"]
        direction TB
        B1["System Prompt Injection: Context: Dungeon, Action: Open Chest"]
        B2["LLM Structured Output (JSON):<br>{<br>  'narrative': 'You obtained a rusty iron sword',<br>  'update': { 'inventory_add': [{ 'name': 'rusty_sword', 'description': 'A rusty iron sword', 'quantity': 1 }] }<br>}"]
        B1 --> B2
    end

    BackendView ==>|"Strict JSON parsing drives UI rendering"| UserView
```
*Figure 5-5. Mapping between player-facing narrative output and TypeScript-controlled structured state updates.*

为了把 Figure 5-5 从概念示意进一步收紧为工程证据，Listing 5-3 依据 `gamePrompts.ts` 中的 JSON 约束与 `useGameActions.ts` 的真实消费字段，展示当前项目中 `StateUpdate` 的结构化边界。这里的关键因果关系是：系统先通过 Prompt 中的严格 JSON 骨架和 TypeScript 类型边界前置定义可接受的数据结构，再要求模型仅返回符合该边界的结构化对象；前端随后只消费 `data.update` 这一结构化字段，从源头阻断非结构化幻觉对系统状态的直接污染。

```ts
interface HpBreakdown {
  action_change: number
  violation_penalty: number
  time_erosion: number
  weather_effect: number
  item_modifier: number
}

interface StateUpdate {
  map_nodes?: LocationNode[]
  map_edges?: MapEdge[]
  status?: number
  hp_breakdown?: HpBreakdown
  violations?: number
  violated_rule?: string
  inventory_add?: Array<Pick<InventoryItem, "name" | "description" | "quantity">>
  inventory_remove?: string[]
  weather?: string
  time?: string
  next_step?: number
  next_chapter?: number
  new_rule?: string
  physical_states?: Record<string, any>
  is_game_over?: boolean
  ending?: "Happy" | "Bad" | "Open" | null
  summary?: GameState["summary"]
}
```

同样重要的是，结构化更新并不是在前端自由文本之上“事后猜测”出来的，而是通过一条 state-first 的真实控制流进入 Store。Listing 5-4 将 `buildActionPrompt()` 与 `useGameActions()` 的核心部分压缩为最小控制片段，以展示当 `Zustand gameStore` 中的硬状态与检索记忆可能冲突时，系统如何优先以前者为准。

```ts
const systemPrompt = buildActionPrompt(currentState, newStepsSinceRest)
const response = await callAI(apiSettings, apiHistory, systemPrompt)
const data = JSON.parse(response)

setGameState(prev => {
  let newInventory = [...prev.inventory]

  if (data.update.inventory_add) {
    data.update.inventory_add.forEach((item: any) => {
      newInventory.push({
        id: item.name,
        name: item.name,
        description: item.description,
        quantity: item.quantity || 1,
      })
    })
  }

  const newNodes = data.update.map_nodes || prev.mapNodes
  const nextStatus = Math.max(0, Math.min(100, data.update.status ?? prev.status))

  return {
    ...prev,
    inventory: newInventory,
    status: nextStatus,
    mapNodes: newNodes,
    currentLocationId: newNodes.find((n: any) => n.status === "current")?.id || prev.currentLocationId,
    physicalStates: data.update.physical_states ?? prev.physicalStates,
  }
})
```

这段控制流的关键不在于引入了某个独立命名的 “Core Controller” 模块，而在于它明确了当前项目的仲裁顺序：结构化硬状态先被写入 `systemInstruction`，模型返回后只有解析成功的 `data.update` 能进入 `gameStore`，而 UI 最终只从 Store 读取地图、库存、HP 与物理状态。换言之，记忆流负责帮助模型“回忆”，但不负责定义前端事实。

## 5.2 Development Environment and Tools
实现环境采用统一的 JavaScript/TypeScript 工具链，以降低跨层集成复杂度。运行时以 Node.js 驱动，前后端统一在 Next.js App Router 架构下组织，状态管理与业务编排由前端控制层和集中状态容器共同完成；外部模型调用通过服务封装与路由代理分层处理，以保证鉴权边界清晰和失败路径可控。为保证复现一致性，开发与验证均在同一项目代码基线下进行，并通过结构化日志验证每次修复是否产生预期行为变化。

| Table 5-1 Development Environment and Toolchain | 版本/说明 |
|---|---|
| Operating System | Windows (项目开发机环境) |
| Runtime | Node.js v24.14.0 |
| Framework | Next.js 15.3.5（App Router） |
| Language | TypeScript 5.8.2 |
| State Management | Zustand 5.0.11 |
| Text SDK / API Client | `@google/genai` 1.29.0；`openai` 6.34.0 |
| State & Interaction Control | 前端集中状态容器 + `useGameActions` 控制层 |
| API Integration | Route Handlers（文本/图像/视频/日志端点） |
| Logging & Observability | 结构化日志（trace/request/session 追踪字段） |
| Build/Package Tooling | npm + Next.js 默认构建链 |

表 5-1 的作用是定义“可复现最小环境集”。后续测试与评估章节的实验结论均建立在该环境与工具口径上，以避免因版本漂移造成结果偏差。
选择统一的 JavaScript/TypeScript 工具链，不仅出于工程便利，也服务于阶段性原型的快速迭代：前后端协同成本更低，日志字段与路由层语义更容易保持一致，从而能更快完成“实现—调试—验证—修复”的闭环。

## 5.3 面向高可用目标的系统鲁棒性增强实现
实现过程中暴露出的关键困难并不集中于单一模型效果，而主要集中于外部模型 API 的不确定性、异构返回结构、长轮次上下文膨胀以及模型供应方安全策略的干预。因而，本节不再把实现细节组织成开发工单式问题簇，而是聚焦于四类真正影响系统高可用性的鲁棒性增强机制：弱网条件下的可观测性保障、异构数据的容错降级、长轮 prompt 膨胀与请求竞态协同治理，以及图像安全策略带来的提示词适配。Chapter 05 的作用，不是展示“修了多少 bug”，而是说明系统如何在真实运行约束下把外部不确定性收束为可追踪、可恢复、可复测的工程边界。

### 5.3.1 弱网环境下的可观测性保障机制（Observability Guarantee in Unstable Networks）
在真实交互阶段，前端多次出现 `Failed to fetch`，触发点位于日志上报流程，导致控制台出现异常噪声并干扰问题定位。其关键挑战并不只是“日志报错”，而是在弱网或链路抖动条件下，可观测性机制本身不应反噬主流程。根据修复日志与链路排查，日志上报在浏览器环境下存在 `sendBeacon` 与回退请求路径兜底不足的问题；同时在历史阶段还出现过请求重叠，放大了连接不稳定时的失败概率。对此，系统将日志上报改为“静默失败不阻塞主流程”，强化 `sendBeacon/fetch` 兜底路径并收敛异常冒泡范围，确保日志系统故障不影响主交互链路。修复后，游戏核心流程不再因日志上报失败而中断，链路稳定性与可观测性恢复到可持续运行状态。更重要的是，日志链路得以继续作为后续实验复核、异常回放和问题簇分析的证据基础。

### 5.3.4 异构数据解析的容错降级策略（Fault-Tolerant Degradation for Heterogeneous Data）
在部分异常回合中，前端出现白屏或渲染崩溃，常见触发条件包括 AI 返回不完整 JSON、BBCode 渲染输入为空以及地图节点缺失坐标字段。其关键挑战在于：面对异构或坏数据输入时，渲染层是否能够通过 fault-tolerant degradation 维持主交互闭环，而不是让局部异常扩散成整屏失效。其根源在于渲染层对异常输入的容错不足，关键字段缺失时仍直接参与渲染，导致组件异常传播至主视图。对此，系统在 JSON 解析链路增加保护，在 BBCode 渲染前增加空值防护，并在地图节点更新时为缺失坐标提供默认回退。经过这些处理后，界面在模拟坏数据与缺失字段场景下仍可持续渲染而不中断主流程，错误也能被日志捕获并用于后续定位。这使前端异常不再直接破坏研究对象的主交互闭环，也说明系统可以把结构化输出张力从“整屏失效”收束为“可记录、可降级、可恢复”的异常。

### 5.3.5 Prompt 膨胀与请求竞态协同治理
长轮次交互中响应时延明显升高，且历史阶段出现过请求重叠，导致连接不稳定与失败放大。问题一方面来自 System Prompt 重复或历史消息累积带来的 token 膨胀，另一方面来自前后端重试策略叠加与并发触发造成的时序失衡。对此，系统收紧了上下文与重试策略：控制 system 消息数量、限制历史裁剪窗口、避免自动重试叠加，并通过交互锁保证回合串行执行。这个过程意味着实现阶段开始把提示策略与交互时序控制从经验性修补，逐步沉淀为可复用的系统规则。修复后，请求重叠风险显著下降，长轮次延迟增长趋势得到抑制，这也为后文关于上下文治理收益的评估提供了必要工程前提。

### 5.3.6 图像敏感词拦截与安全词替换机制
图像生成阶段曾频繁出现 `400` 拒绝，且错误与敏感内容检测直接相关，导致图像链路稳定性下降。其根因在于剧情提示词中包含高风险词汇，触发了图像模型的内容安全过滤策略。对此，系统在提示词生成规则中加入敏感词替换与安全表达约束，统一使用低风险同义描述以避免命中过滤阈值。修复后，相关场景下图像生成成功率提升，敏感词导致的直接拒绝显著减少。这表明多模态实现不仅是能力接入问题，也涉及与模型供应方安全策略之间的工程适配。

上述四类实现共同说明，Implementation 阶段的核心收益在于把“可运行”升级为“可验证、可恢复、可追踪”。这些增强机制不是为了掩盖前期代码瑕疵，而是为了让系统在弱网、异构输出、长轮膨胀与外部安全策略干预等真实运行条件下仍能维持高可用目标。这也为后续 Testing 与 Results 章节提供了可量化、可回放的证据基础。
