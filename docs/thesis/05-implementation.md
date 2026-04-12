# 05 Implementation

## 5.1 Implementation Details
本章聚焦“设计如何落地为可运行系统”。因此，本研究的实现对象并非停留在概念验证层，而是已经形成了可运行原型，并经历多轮联调、问题修复与回归复测。实现流程从模型配置开始：用户在配置界面填写文本、图像、视频模型参数后，前端首先进行基础校验并写入运行时配置，再进入交互主循环。每一轮交互中，控制层先接收玩家输入并触发文本链路，优先获取叙事文本与结构化状态更新，以确保用户在高时延场景下仍能快速看到可读反馈；随后系统异步触发图像与视频链路，分别生成当轮场景与镜头资产，并在后台完成轮询与回填。该实现策略将“首响应速度”与“多模态完整性”解耦，优先保证叙事反馈连续，再逐步补全多模态资产，避免视频任务阻塞主交互。

![Figure 5-2 Configuration Entry Interface](images_en/setup-api-config+en.png)
*Figure 5-2. Configuration entry interface for text, image, and video model setup before runtime validation.*

在状态与数据落地方面，系统将每轮输入、模型输出、状态变化、失败分支和恢复路径写入统一日志口径，并通过请求级追踪字段串联前后端事件，支撑回放分析与实验复核。动态记忆流机制在实现层通过“事件写入—候选检索—上下文回注”闭环接入文本推理链路，使系统在长回合下不依赖全量历史拼接，而是优先保留近期关键事件并召回高相关历史记忆，从而缓解上下文膨胀与叙事漂移。系统实现严格遵循 Figure 4-3 所定义的时序范式，即文本链路先返回 narrative（即当轮叙事文本）与结构化状态，再由图像和视频链路异步补全多模态资产，并由统一日志字段串联整个回合。为了证明这一异步多模态链路并非概念描述，Listing 5-1 给出了项目中视频轮询的精简 TypeScript 实现。该代码对应视频生成过程与前端控制层的组合逻辑：文本结果先返回，前端立即写入 storyboard placeholder（即分镜条目中的占位状态，用于在视频尚未完成时先保留当前回合的可视化槽位）；随后后台每 5 秒轮询视频任务状态，成功后再把 `videoUrl`（即最终生成视频资源的访问地址）回填到当前 storyboard 项，从而避免视频生成阻塞主交互。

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

async function requestVideoAsset(settings: RuntimeConfig, prompt: string, startImageUrl?: string) {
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

对于“长上下文治理的核心机制究竟如何落地”的问题，真正关键的是：系统如何在一个可能持续增长的历史消息数组中，以足够轻量的方式完成记忆打分与前 K 项筛选（Top-K filtering）。为此，项目将该逻辑直接置于文本主链路内部，而不是额外引入默认的向量化检索请求。Listing 5-2 展示了当前轻量历史排序路径的精简执行逻辑：系统先对文本做轻量切分，再对候选历史消息执行单次遍历打分，最后按分数从高到低排序，并仅保留前 K 条候选历史片段回注上下文；这里的 K 表示每轮允许进入提示上下文的历史片段数量上限。这里的词面相关性计算不依赖独立分词库，而是通过小写化、去标点和空白切分形成轻量 token 集合；这种 token overlap 的作用，是用最小额外开销刻画当前输入与历史候选之间的局部词面重合程度。与此同时，候选范围本身已经被最近窗口与历史召回规模约束到有限集合，因此该过程虽然包含遍历与排序，但不会像通用向量检索那样把额外外部调用压入每一轮文本交互的事件循环关键路径。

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
  .slice(0, maxRecallCount)
  .sort((a, b) => a.message.timestamp - b.message.timestamp)
  .map((item) => item.message)
```

实现完成后的回顾旅程界面则承接了前述异步多模态链路的最终产物：系统在结局后汇总分镜、图像与拼接后的视频结果，使用户能够对整段互动过程进行回放与复查。该界面既是产品交付结果，也是验证“多模态资产确已完成回填”的直接证据。实际回顾页如 Figure 5-3 所示。

![Figure 5-3 Review Journey Interface](images_en/review-journey+en.png)
*Figure 5-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.*

对于单回合实现层，系统不是简单地“发请求—等结果”，而是围绕玩家输入、状态更新与界面反馈构成一条短闭环。单回合时序如 Figure 5-4 所示。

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

从具体的技术实现来看，系统还需要把“用户看到的自然语言结果”稳定映射回可验证的结构化状态。也就是说，界面上看到的一句剧情文本，背后对应的是 Prompt 上下文、JSON 结构与状态字段更新，而不是不可追踪的聊天输出。该对应关系如 Figure 5-5 所示。这里需要强调的不是“事后把 LLM 输出归纳成某种 schema”，而是系统在生成前已经通过 Prompt 中的严格 JSON 结构与 TypeScript 类型边界前置定义了结构化输出接口，并要求模型以此作为返回格式。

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

为了把这个逻辑从概念示意进一步收紧为工程证据，Listing 5-3 展示了当前项目中结构化状态更新的边界。这里的关键因果关系是：系统先通过生成前的严格 JSON 骨架与类型边界前置定义可接受的数据结构，再要求模型仅返回符合该边界的结构化对象；前端随后只消费其中承担状态更新职责的结构化字段，从源头阻断非结构化幻觉对系统状态的直接污染。

```ts
interface StateBreakdownFields {
  action_change: number
  violation_penalty: number
  time_erosion: number
  weather_effect: number
  item_modifier: number
}

interface StructuredStateUpdate {
  map_nodes?: LocationNode[]
  map_edges?: MapEdge[]
  status?: number
  hp_breakdown?: StateBreakdownFields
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

同样重要的是，结构化更新并不是在前端自由文本之上“事后猜测”出来的，而是通过一条状态优先的控制流进入结构化状态容器。Listing 5-4 将生成前状态约束与状态提交链路（当前实现分别对应动作提示构造过程与前端控制层）压缩为最小控制片段，以展示当集中状态容器中的硬状态与检索记忆可能冲突时，系统如何优先以前者为准。

```ts
const systemPrompt = constructActionPrompt(currentState, newStepsSinceRest)
const response = await invokeTextModel(apiSettings, apiHistory, systemPrompt)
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

这段控制流的关键在于它明确了当前项目的仲裁顺序：结构化硬状态先以前置约束形式注入生成上下文，模型返回后只有解析成功的结构化状态更新能进入系统状态容器，而界面最终也只从该结构化状态容器读取地图、库存、HP 与物理状态。这代表记忆流只负责帮助模型“回忆”，但不负责定义用户界面中的可执行事实。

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
| State & Interaction Control | 集中状态容器 + 前端控制层 |
| API Integration | Route Handlers（文本/图像/视频/日志端点） |
| Logging & Observability | 结构化日志（请求级追踪字段） |
| Build/Package Tooling | npm + Next.js 默认构建链 |

表 5-1 的作用是定义“可复现最小环境集”。后续测试与评估章节的实验结论均建立在该环境与工具口径上，以避免因版本漂移造成结果偏差。
选择统一的 JavaScript/TypeScript 工具链，不仅出于工程便利，也服务于阶段性原型的快速迭代：前后端协同成本更低，日志字段与路由层语义更容易保持一致，从而能更快完成“实现—调试—验证—修复”的闭环。

## 5.3 Engineering Stability Baseline
在实现过程中，针对弱网、异构数据解析及外部 API 波动等工程挑战，系统实施了一系列容错与降级策略，具体处理细节见 Appendix E。
