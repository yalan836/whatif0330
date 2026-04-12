# 05 Implementation

## 5.1 Implementation Details
本章聚焦“设计如何落地为可运行系统”。本文的实现对象不是停留在概念验证层的原型，而是已经完成多轮联调、问题修复与回归复测的可运行系统。整体实现链路遵循一个明确原则：先保证文本主链路及时返回叙事与结构化状态，再异步补全图像与视频资产，以避免高时延的多模态任务阻塞主交互。换言之，工程实现的核心不是堆叠更多功能，而是在真实外部接口波动条件下维持“可用、可追踪、可回放”的交互闭环。

![Figure 5-2 Configuration Entry Interface](images_en/setup-api-config+en.png)
*Figure 5-2. Configuration entry interface for text, image, and video model setup before runtime validation.*

在状态与数据落地方面，系统将每轮输入、模型输出、状态变化、失败分支和恢复路径写入统一日志口径，并通过请求级追踪字段串联前后端事件，支撑回放分析与实验复核。动态记忆流机制则通过“事件写入—候选检索—上下文回注”闭环接入文本推理链路，使系统在长回合下不依赖全量历史拼接，而是保留近期窗口并补充少量高相关历史记忆，从而缓解上下文膨胀与叙事漂移。

在多模态异步实现上，系统采用占位条目与后台轮询相结合的方式处理视频链路：文本结果返回后，前端先为当前回合写入可视化占位状态，随后异步轮询视频任务，成功后再把最终资源地址回填至对应分镜条目。这一实现使“首响应速度”与“多模态完整性”被明确解耦，避免慢链路视频生成拖垮主交互节奏。相应地，统一日志字段负责把文本、图像、视频与回填事件串成单回合可回放证据链。

对于长上下文治理的落地，本文将 `Proposed` 方法直接接入文本主链路。系统在保留固定最近窗口的同时，对其余历史事件建立向量表示，并依据当前输入完成语义召回，再将少量高相关片段回注上下文。这样处理的目的，不是简单扩大历史拼接规模，而是在受限上下文预算下优先保留对后续事实、规则、状态与因果判断最具约束力的历史证据，从而把长上下文治理落实为可运行、可审计、可复核的实时机制。

实现完成后的回顾旅程界面承接了前述异步多模态链路的最终产物：系统在结局后汇总分镜、图像与拼接后的视频结果，使用户能够对整段互动过程进行回放与复查。该界面既是产品交付结果，也是“多模态资产确已完成回填”的直接工程证据。实际回顾页如 Figure 5-3 所示。

![Figure 5-3 Review Journey Interface](images_en/review-journey+en.png)
*Figure 5-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.*

从结构化状态更新来看，系统并不是在前端自由文本之上“事后猜测”世界事实，而是在生成前预置严格的 JSON 骨架与类型边界，并在生成后仅消费承担状态更新职责的结构化字段。换言之，叙事文本负责提供玩家可读的结果，结构化状态负责定义系统可执行的事实；当两者发生张力时，真正写入状态容器的只能是经过解析和约束检查的结构化更新。这一机制保证了历史回忆与自由生成可以影响叙事表现，但不能越权覆写库存、地图、HP 与物理状态等硬事实。

### Core Implementation Evidence
为避免本节停留在抽象描述，下面给出与本文方法直接对应的三段核心实现代码节选。它们分别对应历史语义召回、结构化状态提交以及多模态异步回填三条关键链路。

首先，向量召回并不是概念上的“后处理步骤”，而是文本路由内部的实际检索函数。系统先将当前输入与候选历史统一向量化，再按余弦相似度排序，并保留固定数量的高相关历史片段：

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

对应地，文本主链路并不是简单拼接全部历史，而是把召回结果与固定最近窗口合并，再作为最终上下文送入模型。这一步把“最近窗口 + 语义召回 + 固定预算”的 Proposed 机制真正接到了生成入口：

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

上述三段代码共同对应了本文实现层的核心闭环：历史事件先被语义召回并压缩回注，随后模型输出的结构化结果被提交为系统事实，最后图像与视频资源以异步回填方式补全到同一分镜记录中。也正因为这三条链路同时存在，本文的方法才不只是一个可离线比较的评测策略，而是已经落实为贯穿文本生成、状态仲裁与多模态反馈的运行时实现。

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

表 5-1 的作用是定义“可复现最小环境集”。后续测试与评估章节的实验结论均建立在该环境与工具口径上，以避免因版本漂移造成结果偏差。
选择统一的 JavaScript/TypeScript 工具链，不仅出于工程便利，也服务于阶段性原型的快速迭代：前后端协同成本更低，日志字段与路由层语义更容易保持一致，从而更快完成“实现—调试—验证—修复”的闭环。

## 5.3 Engineering Stability Baseline
在实现过程中，针对弱网、异构数据解析及外部 API 波动等工程挑战，系统实施了一系列容错与降级策略，具体处理细节见 Appendix E。
