# 05 Implementation

## 5.1 Implementation Details
本文整体实现链路遵循一个明确原则：先保证文本主链路及时返回叙事与结构化状态，再异步补全图像与视频资产，以避免高时延的多模态任务阻塞主交互。

在实现层，系统首先通过统一日志口径记录输入、输出、状态变化与异常路径，以支撑回放分析和实验复核；同时采用文本先返回、图像与视频异步回填的多模态处理方式，避免慢链路任务阻塞主交互。对于长上下文治理，系统在保留最近窗口的同时对较早历史进行启发式召回与回注，以在有限上下文预算下保留关键约束信息。运行时状态则始终以结构化字段为准，自由叙事文本只承担展示作用，不直接覆写库存、地图、HP 等系统事实。结局后的回顾旅程界面进一步汇总分镜、图像与视频结果，用于支持整段互动过程的回放与复查。

### Core Implementation Evidence
下面给出与本文方法直接对应的三段核心实现代码节选。它们分别对应动态记忆打分、结构化状态提交以及多模态异步回填三条关键链路。

首先，本文默认主线采用的不是纯向量召回，而是启发式动态记忆打分函数。系统对候选历史同时计算 token overlap 近似的相关性、基于消息位置的新近度，以及按消息角色设置的附加权重，再组合为最终分值：

```ts
function computeImportanceScore(
  message: Message,
  lastUserMessage: Message,
  totalMessages: number,
  index: number,
  scoring?: TextRequest["retrievalScoring"]
) {
  const messageTokens = new Set(tokenize(message.content));
  const userTokens = tokenize(lastUserMessage.content);
  const overlap = userTokens.filter((token) => messageTokens.has(token)).length;
  const relevance = userTokens.length > 0 ? overlap / userTokens.length : 0;
  const recency = totalMessages > 1 ? index / (totalMessages - 1) : 1;
  const relevanceWeight = Number.isFinite(scoring?.relevanceWeight) ? Number(scoring?.relevanceWeight) : 0.6;
  const recencyWeight = Number.isFinite(scoring?.recencyWeight) ? Number(scoring?.recencyWeight) : 0.25;
  const roleFactorWeight = Number.isFinite(scoring?.roleFactorWeight) ? Number(scoring?.roleFactorWeight) : 0.15;
  const roleWeights = scoring?.roleWeights || {};
  const roleWeight =
    typeof roleWeights[message.role] === "number"
      ? Number(roleWeights[message.role])
      : message.role === "assistant"
        ? 0.55
        : message.role === "user"
          ? 0.7
          : 0.25;
  return relevance * relevanceWeight + recency * recencyWeight + roleWeight * roleFactorWeight;
}
```

对应地，文本主链路会对候选历史执行评分、降序排序、Top-K 筛选与按时间重排，再与最近窗口共同拼接为最终输入。这一步把第四章中的“相关性 + 新近度 + 角色权重”真正接到了运行入口：

```ts
const scored = candidateHistorical
  .map((message, index) => ({
    message,
    score: computeImportanceScore(
      message,
      lastUserMessage,
      candidateHistorical.length,
      index,
      body.retrievalScoring
    ),
  }))
  .sort((a, b) => b.score - a.score)
  .slice(0, safeRagLimit)
  .sort((a, b) => a.message.timestamp - b.message.timestamp)
  .map((item) => item.message);

const combinedMessages = [...scored, ...recentMessages];
```

需要特别说明的是，代码中确实还保留了 `selectEmbeddingRelevantMessages()` 与 `embedTexts()`，但它们服务于实验对照路径，而不是本文默认主线。就代码键名而言，该路径对应 `baseline_c`；就论文中的实验展示命名而言，它对应第 6 章和第 7 章所称的 `Baseline C`。该路径在每轮比较中对当前 query 与候选历史执行向量化并按余弦相似度排序，目的是为正式评测提供一条可对照的通用向量检索方案，而非代表线上主流程已经采用向量缓存或向量数据库持久化机制。相对地，论文中的 `Proposed` 对应的是前文展示的启发式动态记忆打分主线。

其次，系统事实并不由自由叙事文本直接决定，而是统一写入 Zustand 状态容器。模型返回结构化字段后，前端通过 `setGameState()` 提交世界规则、地图节点与历史记录，使后续界面渲染和规则判断都以同一份运行时状态为依据：

```ts
setGameState(prev => ({
  ...prev,
  world: { ...prev.world!, rules: data.rules },
  mapNodes: data.map_nodes || [],
  mapEdges: data.map_edges || [],
  currentLocationId:
    data.map_nodes?.find((n: any) => n.status === 'current')?.id || '',
  history: [
    ...prev.history,
    {
      id: 'start',
      role: 'assistant',
      content: data.scene,
      timestamp: Date.now()
    }
  ]
}));
setOptions(data.options || []);
```

最后，多模态链路采用“先提交文本与状态，再异步补齐局部媒体资产”的方式运行。实现上，系统先为当前轮次创建带唯一标识的 `storyboard` 项，再把图像与视频结果定点回填到该项，而不是把晚到结果直接覆盖为新的全局前台状态：

```ts
const newStoryboardItem: StoryboardItem = {
  id: actionTurnId,
  chapter: actionChapterForDisplay,
  step: actionStepForDisplay,
  imageUrl: currentState.currentImage,
  text: data.narrative,
  actionText: videoPrompt,
  nextStaticPrompt: data.next_static_prompt,
  videoUrl: apiSettings.videoApiKey ? 'pending' : undefined
};

setGameState(prev => ({
  ...prev,
  storyboard: [...prev.storyboard, newStoryboardItem]
}));

generateVideo(apiSettings, videoPrompt, firstFrameImageUrl, duration).then(videoUrl => {
  if (!isCurrentSession(sessionId)) return null;
  if (!videoUrl) return null;
  setGameState(prev => {
    let nextState = updateStoryboardItem(prev, actionTurnId, item => ({ ...item, videoUrl }));
    if (isActiveVisualTurn(actionTurnId)) {
      nextState = { ...nextState, currentVideo: videoUrl };
    }
    return nextState;
  });
});
```

这里的关键不在于使用 Promise 本身，而在于把异步写入限制为“所属分镜项”这一局部提交单元，并以会话失效和当前视觉回合约束隔离晚到结果。由此，旧回合媒体任务在后续轮次开始后即使返回，也只补齐对应历史分镜，而不会覆盖新的 `currentImage/currentVideo`。因此，系统实现的不是无约束的异步回调拼接，而是一种面向单状态树叙事交互的轻量级时序安全机制：文本主链路优先推进，媒体资产后台补齐，局部回填与前台写权限约束共同用于降低异步失配与乱序覆盖风险。

## 5.2 Development Environment and Tools
实现环境采用统一的 JavaScript/TypeScript 工具链，以降低跨层集成复杂度。运行时以 Node.js 驱动，前后端统一在 Next.js App Router 架构下组织，状态管理与业务编排由前端控制层和集中状态容器共同完成；外部模型调用通过服务封装与路由代理分层处理，以保证鉴权边界清晰和失败路径可控。为保证复现一致性，开发与验证均在同一项目代码基线下进行，并通过结构化日志检查修复是否带来与预期一致的行为变化。

*Table 5-1. Development environment and toolchain.*

| item | 版本/说明 |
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

### Deployment Architecture
当前线上版本采用 Vercel 承载前端页面与 Next.js Route Handlers 的单仓全栈部署形态，前后端同域运行，公共 Web 入口与 API 网关保持一致的请求边界。就仓库中的实际实现而言，核心链路按 Node.js 运行时组织：前端通过 `src/services/aiService.ts` 调用 `/api/ai/text`、`/api/doubao/proxy` 与 `/api/video/join` 等 Route Handlers，再由这些处理器转发到外部模型服务、统一记录日志并返回结构化结果。

视频长任务并不是通过单个长时间阻塞的 serverless 请求维持，而是采用“提交任务 - 获取 task id - 前端轮询 - 结果回填”的生命周期管理机制。具体来说，前端先向 `/api/doubao/proxy` 发送一次创建任务请求；外部服务返回 task id 后，前端以约 5 秒间隔重复发起短时 GET 轮询，每次轮询都由 Route Handler 代理到上游任务状态接口；成功后再把 `videoUrl` 回填到 `storyboard`。因此，长时间等待被拆成多次短生命周期请求，而不是把一次函数调用持续挂起数十秒以上；代理层当前还为单次上游请求设置了约 50 秒超时，以避免单次轮询占满函数执行时长。该设计的目标不是消除外部视频生成的高延迟，而是在 Serverless 约束下把“等待视频完成”转化为可恢复、可中断、可记录的异步任务流。


## 5.3 Engineering Stability Baseline
在实现过程中，系统为了获得可测试、可复核的运行基线，主要处理了三类工程稳定性挑战。

挑战 1 是弱网与链路抖动条件下的可观测性失稳。早期问题集中出现在日志上报链路，`Failed to fetch` 会在网络不稳定时放大异常噪声，甚至反向干扰主流程。对此，系统将日志上报调整为静默失败不阻塞主交互，并强化 `sendBeacon` 与回退请求路径的兜底逻辑，使可观测性机制本身不再破坏闭环运行。

挑战 2 是异构或坏数据输入导致的前端渲染失稳。实践中，不完整 JSON、空 BBCode 输入和缺失坐标的地图节点都可能引发白屏或组件级崩溃。对此，系统在 JSON 解析、BBCode 渲染和地图节点更新等环节加入容错保护与默认回退，将异常从“整屏失效”收束为“可记录、可降级、可恢复”的局部问题。

挑战 3 是图像生成阶段的外部安全审核约束。部分剧情提示词会触发图像模型的内容安全过滤，导致接口直接拒绝并拖累多模态链路稳定性。对此，系统在提示词生成阶段增加敏感表达替换与安全化改写策略，以降低审核拒绝概率，并使图像链路能够在供应方约束下保持更稳定的可用性。
