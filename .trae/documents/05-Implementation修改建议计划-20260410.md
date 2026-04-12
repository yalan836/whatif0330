# 05 Implementation 修改建议计划

## Summary

本轮计划聚焦 `docs/thesis/05-implementation.md` 的定向重构，并按需联动 `docs/thesis/07-results-evaluation.md`、`docs/thesis/front-matter.md` 与 `docs/thesis/images/README.md`。目标不是把实现章扩成代码手册，而是在现有 `5.1–5.3` 框架内系统修复三类核心问题与一类可复现性问题：第一，删除 `5.3.2`、`5.3.7`、`5.3.8` 这三节明显偏低级 bug/表单校验/报错可诊断性的内容，并将 `5.3.1`、`5.3.4`、`5.3.5`、`5.3.6` 重新收束为“面向高可用目标的系统鲁棒性增强实现”；第二，在 `5.1` 中补入动态记忆流启发式打分与 Top-K 过滤的核心 TypeScript 执行逻辑，明确 token overlap 的具体计算方式与其在工程上的性能边界；第三，把 Figure 5-5 与 Listing 5-2 的表述从“后验归纳 schema”改为“Schema-Driven Generation”，以避免让评审误读为“先让 LLM 自由生成，再由前端事后兜底”；第四，将 Table 5-1 从泛化版本号改为项目可验证的确切依赖版本。执行后，第 05 章应更像一章“核心实现证据 + 高可用机制落地”的实现章，而不是杂糅了日常 bug 修复与松散代码摘录的开发叙事。

## Current State Analysis

### 1. 目标文件与联动范围

- 主修改文件已确认存在：`docs/thesis/05-implementation.md`
- 经直接核读，当前第 05 章已包含：
  - `5.1 Implementation Details`
  - `5.2 Development Environment and Tools`
  - `5.3 Architectural Evolution Under Systematic Constraints`
- 由于用户要求重命名并删节 `5.3`，且该节内容通常会在结果章与目录图表中被回指，因此本轮预计需要最小联动：
  - `docs/thesis/07-results-evaluation.md`
  - `docs/thesis/front-matter.md`
  - `docs/thesis/images/README.md`
- 本轮计划不直接改源码，但实现叙述必须严格锚定到以下真实文件：
  - `app/api/ai/text/route.ts`
  - `src/services/aiService.ts`
  - `src/hooks/useGameActions.ts`
  - `src/prompts/gamePrompts.ts`
  - `src/types.ts`
  - `package.json`

### 2. 当前第 05 章的真实问题

#### 2.1 `5.3` 的问题：高可用实现与低级 bug 修复混杂

- 当前 `5.3` 标题为 `Architectural Evolution Under Systematic Constraints`，但八个子节中确实混入了明显不适合作为硕士论文核心实现叙事的内容：
  - `5.3.2 章节与轮次边界停滞`：本质上是章节/轮次边界条件处理错误；
  - `5.3.7 连接测试可诊断性改造`：本质上是错误信息输出更细；
  - `5.3.8 模型配置鲁棒性修复`：大量内容落在前端配置校验与参数合法性防护。
- 当前 `5.3.1`、`5.3.4`、`5.3.5`、`5.3.6` 则更接近“外部模型 API 不确定性 + 异构数据 + 长上下文 + 安全策略”的系统级鲁棒性增强，明显更符合用户希望保留的方向。
- 当前 `5.3.3 视频首帧与分镜错位` 虽比 `5.3.2/7/8` 更有系统色彩，但用户明确点名“保留 5.3.1、5.3.4、5.3.5、5.3.6，将这四节重新打包”，因此按用户口径，`5.3.3` 也应视为删除对象，而非保留项。

#### 2.2 `5.1` 的问题：核心记忆检索实现缺失

- 当前 `5.1` 已给出：
  - 视频异步轮询的 `Listing 5-1`
  - `StateUpdate` 边界的 `Listing 5-2`
  - state-first 提交逻辑的 `Listing 5-3`
- 但当前确实缺少一段最关键的实现证据：动态记忆流启发式打分与 Top-K Filter 的 TypeScript 代码。
- 真实实现已经存在于 `app/api/ai/text/route.ts`，包括：
  - `tokenize()`
  - `computeImportanceScore()`
  - `buildMessagesByExperiment()` 中 `proposed` 路径的遍历、打分、排序、截取与按时间回排。
- 这段逻辑不仅能回应“token overlap 是如何计算的”，还能顺势解释其工程复杂度：
  - 当前实现对 `candidateHistorical` 做单次遍历打分；
  - 排序后取 `Top-K`；
  - 在文本主链路上只对候选历史做轻量字符串切分与集合交集，而没有把 embedding 请求纳入默认主路径。
- 因此，这一段应进入 `5.1`，并以新 `Listing 5-X` 的形式出现，作为“核心方法已真正落地”的代码级证据。

#### 2.3 `5.1` 的问题：Schema 表述存在因果倒置风险

- 当前 Figure 5-5 附近的句子是：
  - “这里展示的不是额外发明的外部 schema 文件，而是对现有 TypeScript 结构化输出边界的严格归纳”
- 这会让评审自然理解为：结构化边界是实现后才总结出来的，而不是作为生成约束前置存在。
- 但从真实代码看，系统实际上已经具备典型的 schema-driven generation 证据链：
  - `buildActionPrompt()` 中显式给出严格 JSON 结构；
  - 提示词最后以 `CRITICAL: You MUST output ONLY valid JSON` 强约束输出形态；
  - `useGameActions.ts` 只消费 `data.update` 的结构化字段，而不是从 narrative 自由文本中事后猜测状态。
- 也就是说，当前真实实现虽然不是通过独立 schema 文件或 zod parser 实现，但已经具备“接口/结构先行 -> LLM 输出受约束 -> 前端仅消费结构化字段”的事实基础。第 05 章的风险是叙事方式写反了，而不是实现事实不存在。

#### 2.4 `5.2` 的问题：Table 5-1 版本粒度过粗

- 当前 Table 5-1 写法仍过于粗糙：
  - `Node.js（与 Next.js 兼容版本）`
  - `Next.js 15.x（App Router）`
- 但 `package.json` 已明确给出多个可直接写入论文的精确版本：
  - `next ^15.3.5`
  - `zustand ^5.0.11`
  - `@google/genai ^1.29.0`
  - `openai ^6.34.0`
  - `typescript ~5.8.2`
- 当前仓库中尚未直接发现精确本机 Node 次版本，但 `package-lock.json` 广泛显示依赖的 `engines.node >=18`，因此执行时应优先通过本地运行环境核实实际 Node 次版本；若仓库内仍无可证据化的次版本来源，则至少将 Node 要求收紧到“Node.js >=18”或等价可验证口径，而不再写泛化表述。

### 3. 与真实实现的可直接对照点

#### 3.1 动态记忆流实现

- `app/api/ai/text/route.ts` 中可直接支撑第 05 章新增 Listing 的逻辑包括：
  - `tokenize()`：通过小写化、正则去标点、按空白切分实现 token overlap 的轻量分词；
  - `computeImportanceScore()`：将 relevance、recency、roleWeight 组合成分数；
  - `buildMessagesByExperiment()`：在 `proposed` 路径中完成候选历史遍历、打分、排序、截取与时间顺序回排。
- 这段代码同时还能支撑性能解释：
  - 计算范围限制在 `candidateHistorical` 而非全量无限历史；
  - 操作是本地字符串切分与数组排序，不需要额外外部 embedding 请求；
  - `ragLimit` 与 `contextLimit` 已在路由层做安全约束。

#### 3.2 Schema-driven generation

- `src/prompts/gamePrompts.ts` 已明确给出 JSON 输出骨架与 `update` 字段要求；
- `src/types.ts` 已存在 `InventoryItem`、`LocationNode`、`MapEdge`、`GameState` 等真实 TypeScript 类型；
- `src/hooks/useGameActions.ts` 已明确展示结构化更新进入 `gameStore` 的路径。

#### 3.3 高可用相关实现

- `5.3.1` 可由日志与弱网容错链路支撑；
- `5.3.4` 可由 JSON 解析保护、BBCode 兜底与地图节点回退支撑；
- `5.3.5` 可由 prompt 窗口限制、交互锁与重试控制支撑；
- `5.3.6` 可由敏感词替换与图像链路安全约束支撑。

## Proposed Changes

### 1. 修改 `docs/thesis/05-implementation.md`

#### 1.1 重写 `5.1 Implementation Details`

- 保留当前视频异步轮询的 `Listing 5-1`，因为它确实是“异步多模态链路如何落地”的核心实现证据。
- 在 `Listing 5-1` 之后、新 `Figure 5-1 / Figure 5-5` 之间，新增一段面向动态记忆流的代码级实现说明，并加入新的 `Listing 5-X`，内容应直接取材自 `route.ts`：
  - 展示 `tokenize()` 的具体逻辑；
  - 展示 `computeImportanceScore()` 的三项加权；
  - 展示 `candidateHistorical -> score -> sort -> slice(top-k)` 的主路径。
- 这段新增说明必须同时回答三件事：
  - token overlap 通过轻量正则切分而非独立分词库实现；
  - 当前 Top-K 过滤发生在有限候选历史集合上；
  - 这种本地轻量字符串计算不会像 embedding API 那样把额外网络调用引入默认文本主链路，因此更符合实时交互的时延预算。
- 同时，Figure 5-5 附近的 schema 叙述要彻底改写为 schema-driven generation 方向：
  - 不再说“事后归纳边界”；
  - 改为“通过 TypeScript 接口与 prompt 中的严格 JSON 结构前置定义输出 schema，并要求 LLM 仅返回符合该结构的数据”；
  - 进一步强调前端只消费 `data.update` 这一结构化边界，而不从自然语言 narrative 中猜状态。
- `Figure 5-5` 图中当前 `state_update` 的标注建议同步改为与真实字段更一致的 `update`，或在图注中更明确地解释 `state_update` 只是读者友好的概念名；当前更推荐直接对齐真实字段，避免无意义双名词并存。

#### 1.2 重写 `5.2 Development Environment and Tools`

- 保留当前“统一 JavaScript/TypeScript 工具链”的主线，但把 Table 5-1 改为更精确的可复现版本。
- 应至少写入以下确切依赖版本：
  - `Next.js 15.3.5`
  - `Zustand 5.0.11`
  - `@google/genai 1.29.0`
  - `openai 6.34.0`
  - `TypeScript 5.8.2`
- 对 Node.js，执行时应按以下顺序确定：
  - 优先通过本地实际运行环境取得精确版本；
  - 若正文仓库内仍只有兼容性信息，则写为 `Node.js >=18` 或等价可验证口径，而不再使用“与 Next.js 兼容版本”这种过虚表述。
- 若表中当前 “API Integration / Logging & Observability / Build Tooling” 仍过于抽象，可保留概括行，但不要挤占核心版本条目空间。

#### 1.3 重构 `5.3`

- 将 `5.3` 标题从 `Architectural Evolution Under Systematic Constraints` 改为：
  - `5.3 面向高可用目标的系统鲁棒性增强实现`
  - 英文可相应改为 `Implementation of System Robustness Mechanisms for High Availability`
- 删除以下三节：
  - `5.3.2 章节与轮次边界停滞`
  - `5.3.7 连接测试可诊断性改造`
  - `5.3.8 模型配置鲁棒性修复（Key/Model/Size/Timeout）`
- 按用户口径，`5.3.3 视频首帧与分镜错位` 也不进入新的四节重打包范围，默认一并删除。
- 保留并重写以下四节，使其统一服务于“外部模型 API 不确定性下的高可用”主线：
  - `5.3.1 弱网环境下的可观测性保障机制`
  - `5.3.4 异构数据解析的容错降级策略`
  - `5.3.5 Prompt 膨胀与请求竞态协同治理`
  - `5.3.6 图像敏感词拦截与安全词替换机制`
- 重写时应强调：
  - 这些不是“开发疏漏修补日志”；
  - 而是面对外部 LLM/API 波动、异构返回、长回合膨胀和安全策略干预时，为维持系统可用性而实现的鲁棒性增强机制。
- `5.3` 开头总述也要相应改写，删除“问题簇”中容易让人联想到工单修复的口吻，改为更聚焦的“高可用目标下的系统约束与增强实现”。

### 2. 可能联动的其他正文文件

#### 2.1 修改 `docs/thesis/07-results-evaluation.md`

- 若 `07` 章当前仍按旧的 `5.3.1–5.3.8` 回指实现问题簇，则需同步重写对应引用。
- 重点不是扩写结果，而是防止：
  - 删除 `5.3.2/3/7/8` 后，结果章仍然显式引用这些节号或问题名。
- 执行时需先检索 `07` 中所有 `5.3.x` 引用，再决定是：
  - 改为新的四个保留小节；
  - 还是改成更抽象的“前述鲁棒性增强实现”。

#### 2.2 修改 `docs/thesis/front-matter.md`

- 若图表目录或章节目录摘要中出现旧 `5.3` 标题，需同步替换为新标题。
- 若目录是静态维护文本，执行时需直接改；若自动生成，则只需确认无需手改。

#### 2.3 修改 `docs/thesis/images/README.md`

- 若 Figure 5-5 素材说明仍用 `state_update` 或仍把 `Listing 5-2` 描述为“后验抽取边界”，需同步改为 schema-driven generation 口径。
- 若 README 中对 `5.3` 图件或小节名有旧表述，也需最小同步。

## Assumptions & Decisions

- 本轮计划执行范围以 `docs/thesis/05-implementation.md` 为主；只有在检索到明确残留引用时，才联动 `07-results-evaluation.md`、`front-matter.md` 与 `images/README.md`。
- 动态记忆流新增 Listing 必须严格来自 `app/api/ai/text/route.ts` 的真实实现，不得将 `Baseline C` 的 embedding retrieval 误写为本文主机制。
- `5.3` 的新保留范围按用户原文严格执行：只保留 `5.3.1`、`5.3.4`、`5.3.5`、`5.3.6`。
- Schema 叙述可以升级为 “schema-driven generation”，但必须以 `buildActionPrompt()` 中真实存在的 JSON 约束和 `data.update` 的结构化消费链为依据，不能虚构独立 schema 引擎或严格类型校验库。
- Table 5-1 的依赖版本以 `package.json` 的真实版本为准；Node.js 精确版本只有在执行时能被本地环境或现有文档证实时才写入，否则使用可验证的兼容性口径。

## Verification

1. 检查 `docs/thesis/05-implementation.md`，确认 `5.3` 已改名为面向高可用目标的系统鲁棒性增强实现，且仅保留 `5.3.1/5.3.4/5.3.5/5.3.6`。
2. 检查 `5.3`，确认 `5.3.2`、`5.3.3`、`5.3.7`、`5.3.8` 已删除，不再以“系统级约束”名义保留低级 bug/表单校验类叙事。
3. 检查 `5.1`，确认已新增动态记忆流打分与 Top-K Filter 的 TypeScript Listing，并明确说明 token overlap 的计算方式与性能边界。
4. 检查 Figure 5-5 与 `Listing 5-2` 相邻段落，确认 schema 表述已改为“前置定义结构化输出边界”，而不是“事后归纳”。
5. 检查 `5.2` 的 Table 5-1，确认 Next.js、Zustand、`@google/genai`、OpenAI SDK、TypeScript 等核心依赖已写成确切版本。
6. 检查 Node.js 版本口径，确认不再写“与 Next.js 兼容版本”这类模糊表述。
7. 若联动了 `07-results-evaluation.md`、`front-matter.md` 或 `images/README.md`，确认其中已无旧 `5.3.x` 节号、旧标题或旧 schema 口径残留。
8. 复读新增 Listing 与 `route.ts`、`gamePrompts.ts`、`useGameActions.ts` 的对应关系，确认论文叙述未超出真实实现边界。
