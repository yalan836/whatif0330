# 05 Implementation

## 5.1 Implementation Details
本文整体实现链路遵循一个明确原则：先保证文本主链路及时返回叙事与结构化状态，再异步补全图像与视频资产，以避免高时延的多模态任务阻塞主交互。

在实现层，系统首先通过统一日志口径记录输入、输出、状态变化与异常路径，以支撑回放分析和实验复核；同时采用文本先返回、图像与视频异步回填的多模态处理方式，避免慢链路任务阻塞主交互。对于长上下文治理，系统在保留最近窗口的同时对较早历史进行语义召回与回注，以在有限上下文预算下保留关键约束信息。运行时状态则始终以结构化字段为准，自由叙事文本只承担展示作用，不直接覆写库存、地图、HP 等系统事实。结局后的回顾旅程界面进一步汇总分镜、图像与视频结果，用于支持整段互动过程的回放与复查。

### Core Implementation Evidence
下面给出与本文方法直接对应的三段核心实现代码节选。它们分别对应历史语义召回、结构化状态提交以及多模态异步回填三条关键链路。

首先，向量召回是文本路由内部的实际检索函数。系统先将当前输入与候选历史统一向量化，再按余弦相似度排序，并保留固定数量的高相关历史片段：

```ts
async function selectEmbeddingRelevantMessages(
  candidateHistorical: Message[],
  lastUserMessage: Message,
  ragLimit: number,
  embeddingApiKey: string,
  embeddingModel: string,
  embeddingBaseUrl: string
) {
  const embeddingInputs = [
    normalizeEmbeddingText(lastUserMessage.content),
    ...candidateHistorical.map((message) => normalizeEmbeddingText(message.content)),
  ];
  const [queryVector, ...messageVectors] = await embedTexts(
    embeddingInputs,
    embeddingApiKey,
    embeddingModel,
    embeddingBaseUrl
  );
  return candidateHistorical
    .map((message, index) => ({
      message,
      score: computeCosineSimilarity(queryVector, messageVectors[index] || []),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, ragLimit)
    .sort((a, b) => a.message.timestamp - b.message.timestamp)
    .map((item) => item.message);
}
```

对应地，文本主链路是把召回结果与固定最近窗口合并，再作为最终上下文送入模型。这一步把“最近窗口 + 语义召回 + 固定预算”的 机制接到了生成入口：

```ts
const relevantMessages = await selectEmbeddingRelevantMessages(
  candidateHistorical,
  lastUserMessage,
  safeRagLimit,
  embeddingApiKey,
  embeddingModel,
  embeddingBaseUrl
);

const combinedMessages = [...relevantMessages, ...recentMessages];
```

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

最后，多模态链路采用“先写入占位分镜，再异步补全资源”的方式运行。系统先把当前轮次的分镜条目插入 `storyboard`，随后分别等待图像生成与视频轮询，成功后再把 `imageUrl` 与 `videoUrl` 回填到对应条目中：

```ts
const newStoryboardItem: StoryboardItem = {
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
  if (videoUrl) {
    setGameState(prev => {
      const updatedStoryboard = [...prev.storyboard];
      updatedStoryboard[itemIndex] = { ...updatedStoryboard[itemIndex], videoUrl };
      return { ...prev, storyboard: updatedStoryboard, currentVideo: videoUrl };
    });
  }
});
```

上述三段代码共同对应了本文实现层的核心闭环：历史事件先被语义召回并压缩回注，随后模型输出的结构化结果被提交为系统事实，最后图像与视频资源以异步回填方式补全到同一分镜记录中。

## 5.2 Development Environment and Tools
实现环境采用统一的 JavaScript/TypeScript 工具链，以降低跨层集成复杂度。运行时以 Node.js 驱动，前后端统一在 Next.js App Router 架构下组织，状态管理与业务编排由前端控制层和集中状态容器共同完成；外部模型调用通过服务封装与路由代理分层处理，以保证鉴权边界清晰和失败路径可控。为保证复现一致性，开发与验证均在同一项目代码基线下进行，并通过结构化日志验证修复是否产生预期行为变化。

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


## 5.3 Engineering Stability Baseline
在实现过程中，系统为了获得可测试、可复核的运行基线，主要处理了三类工程稳定性挑战。

挑战 1 是弱网与链路抖动条件下的可观测性失稳。早期问题集中出现在日志上报链路，`Failed to fetch` 会在网络不稳定时放大异常噪声，甚至反向干扰主流程。对此，系统将日志上报调整为静默失败不阻塞主交互，并强化 `sendBeacon` 与回退请求路径的兜底逻辑，使可观测性机制本身不再破坏闭环运行。

挑战 2 是异构或坏数据输入导致的前端渲染失稳。实践中，不完整 JSON、空 BBCode 输入和缺失坐标的地图节点都可能引发白屏或组件级崩溃。对此，系统在 JSON 解析、BBCode 渲染和地图节点更新等环节加入容错保护与默认回退，将异常从“整屏失效”收束为“可记录、可降级、可恢复”的局部问题。

挑战 3 是图像生成阶段的外部安全审核约束。部分剧情提示词会触发图像模型的内容安全过滤，导致接口直接拒绝并拖累多模态链路稳定性。对此，系统在提示词生成阶段增加敏感表达替换与安全化改写策略，以降低审核拒绝概率，并使图像链路能够在供应方约束下保持更稳定的可用性。
