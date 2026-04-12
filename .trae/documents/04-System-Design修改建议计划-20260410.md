# 04 System Design 修改建议计划

## Summary

本轮计划聚焦 `docs/thesis/04-technical-design.md` 的定向重构，并按需联动 `docs/thesis/images/README.md`。目标不是重写系统设计全章，而是在现有 `4.1–4.5` 结构内系统修复三类核心问题与两类写作问题：第一，为当前基于 token overlap 的轻量检索机制补上充分的工程辩护，明确它不是“技术退化的无意识结果”，而是在实时 Web 交互、上下文预算和规则约束场景下的有意工程取舍；第二，为 `0.6 / 0.25 / 0.15` 与角色权重等超参数补上来源说明，明确其当前属于经验启发式设定而非全局最优参数；第三，把 `4.4` 中“结构化状态优先于检索记忆与 narrative 文本”的裁决原则扩展为可执行的工程工作流，具体说明系统如何拦截、忽略、覆写或降级处理冲突更新；第四，清理全章中的防御性元讨论语句；第五，删除 `4.5 Figure Integration Note` 这类排版备忘录式正文。执行后，第 04 章应更像一章面向系统工程评审的学术设计章节，而不是对当前实现的自我辩护说明。

## Current State Analysis

### 1. 目标文件与联动范围

- 主修改文件已确认存在：`docs/thesis/04-technical-design.md`
- 与本轮直接联动的图件说明文件已确认存在：`docs/thesis/images/README.md`
- 本轮不需要联动代码实现文件，但必须以以下真实实现作为正文修订依据：
  - `app/api/ai/text/route.ts`
  - `src/prompts/gamePrompts.ts`
  - `src/hooks/useGameActions.ts`
  - `src/services/aiService.ts`

### 2. 当前第 04 章的真实问题

#### 2.1 `4.2` 的问题：token-overlap 检索口径虽真实，但辩护不足

- 当前 `4.2` 已经诚实写出：`Rel(q, m_i)` 不是余弦相似度，而是 token overlap 比例；这与 `app/api/ai/text/route.ts` 中的真实实现一致。
- 但现稿只停留在“这是一种轻量、可审计的启发式排序过程”，还没有进一步解释为什么在一个 LLM 叙事系统中，本文没有把 embedding retrieval 作为方法本体。
- 当前仓库事实表明，这种辩护完全可以建立在真实工程约束之上：
  - 本文方法本体运行在实时文本主链路中，目标是维持低时延与稳定交互；
  - `Baseline C` 已经作为独立 embedding 检索路径存在，且其实现需要额外 embedding API 调用与向量相似度计算；
  - 在规则约束型游戏指令域中，物品名、地点名、章节状态与系统字段常常依赖精确字符串或局部词面匹配，而非泛语义相似度。
- 因此，第 04 章当前最大缺口不是“是否诚实”，而是“如何把真实但看起来朴素的实现转写成可被学术评审接受的工程取舍”。

#### 2.2 `4.2` 的问题：魔法数字缺乏来源说明

- 当前 `4.2` 直接给出：
  - `0.6 / 0.25 / 0.15`
  - `assistant = 0.55`
  - `user = 0.7`
  - `system = 0.25`
- 这些数值与 `route.ts` 的真实实现完全一致，但正文没有说明它们究竟是：
  - 先导实验标定结果；
  - 经验启发式设定；
  - 还是某种来自文献的固定系数。
- 结合现有仓库与测试工件，当前没有发现支持“系统性网格搜索已完成”的正式证据，因此计划中不能把它们包装成已完成参数最优化结果。
- 更稳妥的写法应当是：明确承认这些系数当前属于 heuristic setup，用来放大“当前输入与近期状态的耦合度”，并将全局参数寻优留作后续工作。

#### 2.3 `4.4` 的问题：状态仲裁原则已经提出，但工程策略仍偏黑盒

- 当前 `4.4` 已经提出全文中极有价值的一条原则：`Store > narrative > recalled memory`。
- 正文也已经写出两个事实：
  - `buildActionPrompt()` 会在 prompt 前置结构化状态；
  - 前端只将解析后的 `data.update` 写入 `gameStore`，再由 UI 渲染。
- 但这还不足以回答审查意见中的工程追问，例如：
  - 当 narrative 文本与库存状态冲突时，系统是截断 narrative、忽略 update、还是前端警示？
  - 当模型返回非法更新时，系统如何降级？
  - 失败后是重试文本模型，还是保留文本但拒绝状态提交？
- 从真实实现看，答案其实可以被更具体地描述：
  - `buildActionPrompt()` 在 prompt 中显式注入 `Inventory`、`Current Map Nodes`、`HP`、`Physical States` 等结构化状态；
  - `useGameActions.ts` 在提交阶段对 `status` 做范围裁剪、对 `inventory_add/remove` 做显式更新、对 `map_nodes` 过滤未知节点、对章节/轮次推进做边界保护、对 `violated_rule` 触发 UI 警示；
  - 当 AI 调用失败时，系统会进行有限重试，最终向界面写入错误叙事提示而不是继续提交无效状态；
  - 多模态链路失败时，系统采用 placeholder、重用上一帧或仅保留静态图像的 graceful degradation。
- 因此，本轮应把 `4.4` 从“原则性描述”重写为“状态覆写阻断器 / 仲裁工作流”的工程叙述。

#### 2.4 写作问题：防御性元讨论过多

- 当前 `4.1`、`4.2`、`4.4` 中多次出现：
  - “本章不把……视为……”
  - “并非单纯出于……”
  - “并不是为了展示……”
- 这些句子虽然意图是解释研究价值，但在学术成稿中确实显得像心理活动式辩解，削弱论证力度。
- 这类句子大多可以保留其后半句的实质内容，但改写为正面陈述。

#### 2.5 写作问题：`4.5 Figure Integration Note` 不应存在于定稿正文

- 当前 `4.5` 明显是面向排版或图件组织的备忘录，而不是正文论证内容。
- 审查意见要求整节删除，这与当前实际内容完全一致，不存在歧义。

### 3. 与图件素材说明的现成支撑

- `docs/thesis/images/README.md` 已经为 `Figure 4-5` 明确写出：
  - 真实算法口径来自 `app/api/ai/text/route.ts`
  - 禁止误写为 embedding / cosine / vector retrieval
- 同一文件也为 `Baseline C` 单独保留了“向量检索基线说明”，这恰好能支撑第 04 章把“本文方法本体”与“实验中的 embedding baseline”严格区分开来。
- `Figure 4-3` 与 `Figure 4-5` 的素材说明虽然已存在，但若第 04 章在本轮新增“状态覆写阻断器 / arbitration workflow”或更明确的 token-overlap 取舍理由，`images/README.md` 中对应图件说明也应最小同步，以保持图文一致。

## Proposed Changes

### 1. 修改 `docs/thesis/04-technical-design.md`

#### 1.1 重写 `4.1 System Architecture and Design`

- 删除“本章不把系统设计视为……”这类防御性开场，改为正面陈述系统架构如何回应第 1 章研究问题。
- 保留当前前后端协同、多模态异步链路、尾延迟主导体验等核心内容，但整体语气改为事实陈述而非自我辩护。

#### 1.2 重写 `4.2 Design Rationale, Technologies, and Core Mechanisms`

- 保留当前公式与真实实现口径，不改动其算法事实。
- 在公式前后补入专门的“工程取舍辩护”段，建议按三层逻辑组织：
  - **实时性约束**：本文方法本体运行在文本主链路中，首要目标是保持轮级响应与交互节奏；embedding 检索虽然作为 `Baseline C` 存在，但它对应的是更高调用复杂度与额外外部依赖，不适合作为当前主链路默认方案。
  - **规则约束域特性**：当前互动叙事高度依赖物品名、地点名、章节状态、规则字段等结构化术语，局部词面重合在许多关键回合中并非缺陷，而是保证状态精确召回的一种有效偏置。
  - **可审计性与部署复杂度**：token overlap + recency + role weighting 可以直接映射到可解释分数，便于日志审计、失败分析与后续消融对照。
- 在这一段中必须避免把 token overlap 吹成“更先进语义理解”，应将其明确写成当前场景中的 deliberate trade-off。
- 紧接着新增“参数来源说明”段：
  - 说明 `0.6 / 0.25 / 0.15` 与角色权重当前属于 heuristic setup；
  - 这些参数的设计目标是放大当前输入、近期上下文与用户行动相关历史的耦合度；
  - 当前论文不宣称其为全局最优，只将其视为在前期原型迭代中确定的工程化配置；
  - 将系统性参数寻优留作未来工作。
- 若正文中继续使用“重要性”一词，需更精确地限定：当前实现中的“重要性”不是独立学习得到的 importance model，而是 role-aware heuristic weighting。

#### 1.3 重写 `4.3 Data Manipulation Techniques`

- 当前 `4.3` 方向基本正确，但建议最小强化一处逻辑：
  - 将“检索阶段根据新鲜度、相关度与重要性生成候选集”改得更精确，避免与第 `4.2` 中“重要性尚非独立模型”产生冲突。
- 可以将本节措辞统一为：基于 token overlap relevance、linear recency 与 role-aware weighting 生成候选优先级。

#### 1.4 重写 `4.4 System Mechanisms and Layered Realization`

- 删除“这样的分层并不是为了展示代码组织得多么整齐……”这类元讨论，改为正面说明分层目的。
- 在当前 `Store > narrative > recalled memory` 基础上，补入一个更具体的状态仲裁工作流，可命名为：
  - `state override interceptor`
  - 或 `state arbitration workflow`
- 该工作流必须基于真实实现写成，至少覆盖以下节点：
  - **Prompt-side preemption**：通过 `buildActionPrompt()` 将 `Inventory`、`Map Nodes`、`HP`、`Physical States` 等结构化状态前置到 `systemInstruction`，尽量在生成前压制与现态冲突的自由文本想象；
  - **Parse-before-commit**：模型返回后先解析 JSON，再从 `data.update` 中抽取状态更新，而不是直接相信 narrative 文本；
  - **Field-level guards**：对 `status` 做上下界裁剪、对 `inventory_add/remove` 做显式存在性更新、对 `map_nodes` 过滤非法/unknown 节点、对章节与轮次推进做边界保护；
  - **Violation signaling**：当 `violated_rule` 出现时，通过 UI 警示与 glitch 效果提示规则冲突，而不是让 narrative 直接越权改写状态；
  - **Failure branch**：当 AI 调用失败或 JSON 不可解析时，系统先做有限重试；若仍失败，则向历史写入错误叙事提示并终止本轮有效状态提交；
  - **Multimodal degradation**：图像/视频链路失败时，不回滚文本主链路，而是采用 placeholder、复用上一帧或仅显示静态图像的方式维持交互连续性。
- 目标不是发明新模块名，而是把当前散落在 `buildActionPrompt()`、`useGameActions.ts` 与 `aiService.ts` 中的真实行为，抽象为“状态覆写阻断器”的系统工程逻辑。
- 需要特别说明一个结论：narrative 文本可以被展示，但其与 state store 冲突时，不拥有反向覆写 store 的权限。

#### 1.5 删除 `4.5 Figure Integration Note`

- 整节删除，不做保留。
- 若 `4.1–4.4` 中某张图的作用说明因此不足，应把相应图注或引导句回填到各自首次出现的段落中，而不是保留一个独立“排版说明节”。

### 2. 修改 `docs/thesis/images/README.md`

- 只做最小同步，不改图号结构。
- 对 `Figure 4-3` 的素材要求补入更明确的写作约束：图示应体现 prompt 前置结构化状态、解析后再提交、规则冲突警示与多模态降级，而不是仅画出理想链路。
- 对 `Figure 4-5` 的素材要求补入一句图文一致性说明：正文会把 token-overlap 检索解释为实时 Web 约束下的工程取舍，不是把它误包装为更先进的语义检索。
- 若 README 中当前没有 `Figure 4-3` 的约束字段，则新增 1–2 行即可，避免图件素材说明与正文改稿后的重点脱节。

## Assumptions & Decisions

- 本轮计划执行范围锁定为 `docs/thesis/04-technical-design.md`，并最小联动 `docs/thesis/images/README.md`。
- 当前第 04 章所讨论的方法本体必须严格对应 `route.ts` 中真实实现，不能把 `Baseline C` 的 embedding retrieval 混写成本文主机制。
- 参数来源说明按“经验启发式设定”处理，不虚构不存在的 `pilot grid search` 或已完成参数最优化结果。
- 状态仲裁工作流必须以当前已实现的 prompt 前置、字段级更新与失败降级为依据，不凭空添加代码中不存在的拦截模块。
- 删除 `4.5` 后，不需要新建替代小节；图的作用应就地写回各自段落。

## Verification

1. 检查 `docs/thesis/04-technical-design.md`，确认 `4.2` 已新增 token-overlap 检索的工程辩护段，而不是只保留“轻量可审计”一句话。
2. 检查 `4.2`，确认 `0.6 / 0.25 / 0.15` 与角色权重已被明确写成 heuristic setup 或等价经验设定，而未被伪装成已完成全局最优标定。
3. 检查 `4.2/4.3`，确认“重要性”表述与真实实现一致，不再给人以“独立 importance model 已完成”的误解。
4. 检查 `4.4`，确认 `Store > narrative > recalled memory` 已扩展为具体状态仲裁工作流，并明确写出失败分支、规则冲突提示与多模态降级逻辑。
5. 检查 `4.1–4.4`，确认防御性元讨论句式已删除或显著收束为正面陈述。
6. 检查 `4.5`，确认整节已删除，且图件作用说明已在相关段落自然承接。
7. 检查 `docs/thesis/images/README.md`，确认 `Figure 4-3/4-5` 的素材说明与新正文重点保持一致。
8. 复读第 04 章与 `route.ts`、`buildActionPrompt()`、`useGameActions.ts` 的对应关系，确认论文叙述没有超出真实实现边界。
