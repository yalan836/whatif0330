# thesis/images 使用说明

## 用途
- 存放论文专用图片、流程图、架构图、实验图。

## 命名建议
- `fig-3-1-system-architecture.png`
- `fig-6-1-testing-matrix.svg`

## 规则
- 文件名使用小写英文与连字符。
- 每张图在对应章节中注明来源与含义。
- 图名、章节号与正文图注必须保持一一对应，不复用已删除旧图的命名。

## Figure 1-1（问题空间图）素材要求
- 建议文件名：`fig-1-1-problem-space-comparison.png`
- 存放位置：`docs/thesis/images/fig-1-1-problem-space-comparison.png`
- 建议画布：16:9（如 1920×1080），白底，矢量导出优先（SVG/PNG）
- 建议内容：左侧“传统单模型对话链路”，右侧“What-if 多模态编排链路”，中间标出主要痛点（时延、失败恢复、可观测性、上下文膨胀）
- 章节引用：`docs/thesis/01-introduction.md` 中 1.1 或 1.5 首次引用并给出图注

## Figure 4-2（状态优先与多模态回填分层控制流图）素材要求
- 当前文件名：`Figure 4-2. Logic flow of state-priority prompting, structured validation, and asynchronous multimodal fill-back.png`
- 当前存放位置：`docs/images/Figure 4-2. Logic flow of state-priority prompting, structured validation, and asynchronous multimodal fill-back.png`
- 用途说明：分层方法流程图（Swimlane-style Method Flow）。展示纵向主流程与横向职责分层（玩家输入、状态优先 Prompt 组装、结构化解析提交、异步多模态回填）。核心用于证明系统并非纯聊天生成，而是具有结构化状态前置校验与异步降级能力的工程闭环。
- 章节引用：`docs/thesis/04-technical-design.md`

## Figure 4-3（状态仲裁工作流图）素材要求
- 建议文件名：`fig-4-3-core-interaction-workflow.svg`
- 存放位置：`docs/thesis/images/fig-4-3-core-interaction-workflow.svg`
- 用途说明：突出“Inject Structured State Snapshot” 与 “State Validation & Arbitration” 两个节点，说明 Prompt 组装前会通过 `systemInstruction` 显式注入当前结构化状态，模型返回后只提交经解析校验的 `data.update` 到 Store
- 写作约束：图中应同时体现失败重试分支、`violated_rule` 冲突警示，以及图像/视频链路失败后的 graceful degradation，而不是仅画理想成功链路
- 章节引用：`docs/thesis/04-technical-design.md`

## Figure 4-4（动态记忆流检索机制图）素材要求
- 建议文件名：`fig-4-4-dynamic-memory-flow.svg`
- 存放位置：`docs/thesis/images/fig-4-4-dynamic-memory-flow.svg`
- 真实算法口径：当前项目的启发式评分由 token overlap relevance、线性 recency 和 role weight 组成，权重为 `0.6 / 0.25 / 0.15`；三者分别表示局部词面相关性、时间新近性与角色约束先验
- 禁止误写：不要标成 embedding / cosine similarity / vector retrieval，因为当前项目并未实现这一路径
- 图文一致性：正文会将该机制解释为实时 Web 交互、上下文预算与规则约束下的工程取舍，而不是将其包装为比语义向量检索更先进的检索方法
- 章节引用：`docs/thesis/04-technical-design.md`

## Proposed（向量检索方案）说明
- 用途说明：作为 Chapter 06/07 中与 `Baseline A / B / C / Proposed` 对照框架一致的通用 RAG 检索方案，不替代 Figure 4-4 的启发式机制图
- 当前实现口径：`Proposed` 使用独立 embedding 检索，从历史消息中按向量相似度召回固定上限的候选片段（当前为 Top-5），再与最近窗口共同送入文本模型
- 写作约束：在论文中将其表述为“通用 embedding-based retrieval / vector retrieval 方案”；同时注意与当前项目默认启发式主链路区分开来

## Baseline C（启发式动态记忆流）说明
- 用途说明：作为 Chapter 06/07 中与 `Baseline A / B / C / Proposed` 对照框架一致的轻量动态记忆方案，对应当前项目默认文本主链路
- 当前实现口径：`Baseline C` 使用 token overlap relevance、线性 recency 与 role weight 的组合打分，在固定预算下选择较早历史片段并与最近窗口共同送入文本模型
- 写作约束：在论文中将其表述为“heuristic dynamic memory stream”；不要将其误写成 embedding / cosine similarity / vector retrieval

## Figure 5-5（叙事输出与结构化状态更新映射图）素材要求
- 建议文件名：`fig-5-5-state-update-mapping.svg`
- 存放位置：`docs/thesis/images/fig-5-5-state-update-mapping.svg`
- 用途说明：用于说明玩家看到的 narrative 文本如何映射到 TypeScript 控制的结构化状态更新，而不是不可追踪的聊天输出
- 字段边界：图内 `update` 需与提示模板模块和前端控制层的真实字段边界一致，重点保留 `inventory_add`、`map_nodes`、`status`、`physical_states` 等核心状态更新
- 写作约束：正文将按 schema-driven generation 口径解释该图，即由 Prompt 中的严格 JSON 结构和 TypeScript 类型边界前置约束输出，而不是事后从 narrative 文本中猜测状态
- 章节引用：`docs/thesis/05-implementation.md`
