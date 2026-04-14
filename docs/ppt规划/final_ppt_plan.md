# 最终答辩PPT规划文档

## 1. 使用说明
- 文档用途：用于制作 10 分钟最终答辩 PPT 的结构化蓝本，并附带一组“核心交互工作流拆页”扩展章节。
- 主线页数：16 页，处于“约 15 页（±2 页）”范围内。
- 主线时长：10.0 分钟，可通过合并页面压缩至 9.5 分钟。
- 扩展章节：新增 5 页核心交互拆解页，供详细答辩、加时展示或老师追问时使用。
- 编号规则：采用“章节-页码-标题”三级编号，对应 PPT 母版页序。
- 页码说明：仓库当前未包含最终论文 PDF，本文先以“第Z页（待最终PDF页码）”占位；拿到最终 PDF 后，只需批量回填页码字段，不影响整体逻辑。
- 素材说明：`assets/` 中已有真实截图副本，也补建了缺失图位的占位素材；占位素材仅用于定位，不代表最终答辩成图。

## 2. 时长调节策略
- 必讲页：05-05、06-10、08-12、08-13、10-16。
- 可合并页：05-06 与 05-07；06-08 与 06-09；08-12 与 08-13。
- 可删减页：02-03、09-15。
- 超时处理：优先删去 02-03 或把 09-15 压缩为结论页内一条。
- 欠时处理：在 06-09 增加 15 秒界面演示说明，在 08-13 增加 15 秒边界解释。

## 3. 幻灯片规划

### 00-01-封面
- 幻灯片标题：What-if 最终答辩
- 核心要点：
  - 项目名称与作者
  - 论文题目
  - 最终答辩场景
  - 主线预告
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-5-2-main-runtime-interface.png`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-2 Main game runtime interface and state panels
- 图片在论文中的角色说明：
  - `fig-5-2-main-runtime-interface.png`：系统运行界面锚点；原始编号/题注：Figure 5-2. Main game runtime interface and state panels (existing project screenshot).
- 设计备注：
  - 深蓝封面
  - 全图压暗铺底
  - 标题淡入
  - 不配短视频

### 02-02-研究背景与问题空间
- 幻灯片标题：研究背景与问题空间
- 核心要点：
  - 分支脚本难扩展
  - 多模态链路更复杂
  - 长上下文易漂移
  - 需可观测与恢复
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-2-1-problem-space-comparison.svg`：第2章第2.7节第Z页（待最终PDF页码）- Figure 2-1 Problem space comparison between traditional branching text games and the What-if dynamic generation system
- 图片在论文中的角色说明：
  - `fig-2-1-problem-space-comparison.svg`：问题空间对照图；原始编号/题注：Figure 2-1. Problem space comparison between traditional branching text games and the What-if dynamic generation system.
- 设计备注：
  - 左文右图
  - 蓝灰配色
  - 关键挑战逐条出现
  - 非全图页

### 02-03-研究目标与研究问题
- 幻灯片标题：研究目标与研究问题
- 核心要点：
  - 目标是稳定闭环
  - RQ1 闭环稳定性
  - RQ2 量化收益
  - RQ3 长轮一致性
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - 无（文字页）
- 图片在论文中的角色说明：
  - 无
- 设计备注：
  - 纯文字页
  - 用三段式编号
  - 不加动画
  - 便于超时删减

### 04-04-研究方法与实验设计
- 幻灯片标题：研究方法与实验设计
- 核心要点：
  - Mixed Methods
  - 定量为主
  - 日志是核心证据
  - 三组实验对照
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-4-1-user-decision-dwell-time.svg`：第4章第4.2.2节第Z页（待最终PDF页码）- Figure 4-1 User Decision Dwell Time across six participant profiles
- 图片在论文中的角色说明：
  - `fig-4-1-user-decision-dwell-time.svg`：用户测试差异示意图；原始编号/题注：Figure 4-1. User Decision Dwell Time across six participant profiles.
- 设计备注：
  - 上文下图
  - 方法页轻色背景
  - 图表静态展示
  - 非全图页

### 05-05-系统总体架构
- 幻灯片标题：系统总体架构
- 核心要点：
  - 前后端协同编排
  - 三链路统一调度
  - 文本先反馈
  - 日志贯穿全链路
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `fig-5-1-system-architecture.svg`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-1 System architecture linking frontend orchestration, backend route handlers, and external multimodal services
  - `fig-5-2-main-runtime-interface.png`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-2 Main game runtime interface and state panels
- 图片在论文中的角色说明：
  - `fig-5-1-system-architecture.svg`：系统架构总览图；原始编号/题注：Figure 5-1. System architecture linking frontend orchestration, backend route handlers, and external multimodal services.
  - `fig-5-2-main-runtime-interface.png`：真实界面锚点；原始编号/题注：Figure 5-2. Main game runtime interface and state panels (existing project screenshot).
- 设计备注：
  - 左架构右界面
  - 架构图为主
  - 关键链路高亮
  - 建议轻动画

### 05-06-核心交互工作流
- 幻灯片标题：核心交互工作流
- 核心要点：
  - 输入先转结构化
  - 状态更新先落地
  - 图像视频后补齐
  - 失败触发降级
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-5-3-core-interaction-workflow.svg`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-3 Core interaction workflow from structured prompting to multimodal completion and graceful fallback
- 图片在论文中的角色说明：
  - `fig-5-3-core-interaction-workflow.svg`：核心工作流图；原始编号/题注：Figure 5-3. Core interaction workflow from structured prompting to multimodal completion and graceful fallback.
- 设计备注：
  - 全宽流程图
  - 仅保留四个节点
  - 逐段强调
  - 非全图页

### 05-07-动态记忆流机制
- 幻灯片标题：动态记忆流机制
- 核心要点：
  - 原子事件持续写入
  - 新鲜度优先
  - 相关度召回
  - 重要性加权
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-5-5-dynamic-memory-flow.svg`：第5章第5.4节第Z页（待最终PDF页码）- Figure 5-5 Dynamic memory flow retrieval with recency, relevance, and importance weighting
- 图片在论文中的角色说明：
  - `fig-5-5-dynamic-memory-flow.svg`：记忆检索机制图；原始编号/题注：Figure 5-5. Dynamic memory flow retrieval with recency, relevance, and importance weighting.
- 设计备注：
  - 中置大图
  - 三因素着色区分
  - 不加复杂动画
  - 可与上一页合并

### 06-08-实现流水线与配置入口
- 幻灯片标题：实现流水线与配置入口
- 核心要点：
  - 配置先校验
  - 主链路低时延
  - 多模态异步补全
  - 观测能力内置
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-6-1-implementation-pipeline.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-1 Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability
  - `fig-6-2-configuration-entry-interface.png`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-2 Configuration entry interface for text, image, and video model setup before runtime validation
- 图片在论文中的角色说明：
  - `fig-6-1-implementation-pipeline.svg`：实现总流水线图；原始编号/题注：Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.
  - `fig-6-2-configuration-entry-interface.png`：配置界面截图；原始编号/题注：Figure 6-2. Configuration entry interface for text, image, and video model setup before runtime validation.
- 设计备注：
  - 上图下界面
  - 用绿色突出校验
  - 动画仅淡入
  - 可与下一页合并

### 06-09-运行界面与回顾闭环
- 幻灯片标题：运行界面与回顾闭环
- 核心要点：
  - 单回合有短闭环
  - 状态更新可见
  - 回顾页汇总资产
  - 前后视图可映射
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-5-4-ui-ux-wireframe.svg`：第5章第5.4节第Z页（待最终PDF页码）- Figure 5-4 UI/UX wireframe showing the narrative viewport, free interaction area, and state panels
  - `fig-6-3-review-journey-interface.png`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-3 Review journey interface showing storyboard accumulation and stitched multimodal assets
  - `fig-6-5-state-mapping.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-5 Mapping between player-facing narrative output and backend structured state updates
- 图片在论文中的角色说明：
  - `fig-5-4-ui-ux-wireframe.svg`：前端布局解析图；原始编号/题注：Figure 5-4. UI/UX wireframe showing the narrative viewport, free interaction area, and state panels.
  - `fig-6-3-review-journey-interface.png`：回顾界面成果页；原始编号/题注：Figure 6-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.
  - `fig-6-5-state-mapping.svg`：前后端状态映射图；原始编号/题注：Figure 6-5. Mapping between player-facing narrative output and backend structured state updates.
- 设计备注：
  - 三图分栏
  - 中间图最大
  - 适合讲用户视角
  - 可删一张副图

### 06-10-关键修复与工程收益
- 幻灯片标题：关键修复与工程收益
- 核心要点：
  - 白屏问题被收敛
  - 请求竞态受控
  - 配置鲁棒性提升
  - 可验证性增强
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `fig-6-4-single-turn-sequence.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-4 Single-turn interaction sequence from player action to state update and UI feedback
  - `fig-7-3-logging-evidence-sample.png`：第7章第7.2节第Z页（待最终PDF页码）- Figure 7-3 Structured logging sample with traceable fields used for testing evidence collection and audit
- 图片在论文中的角色说明：
  - `fig-6-4-single-turn-sequence.svg`：单回合执行时序图；原始编号/题注：Figure 6-4. Single-turn interaction sequence from player action to state update and UI feedback.
  - `fig-7-3-logging-evidence-sample.png`：日志证据样例图；原始编号/题注：Figure 7-3. Structured logging sample with traceable fields used for testing evidence collection and audit.
- 设计备注：
  - 左时序右日志
  - 用红绿对比修复前后
  - 讲解需慢半拍
  - 必讲页

### 07-11-测试框架与证据链
- 幻灯片标题：测试框架与证据链
- 核心要点：
  - 四层测试目标
  - 工件统一落盘
  - 假设与指标对齐
  - 结果可复核
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-7-1-testing-matrix.svg`：第7章第7.1节第Z页（待最终PDF页码）- Figure 7-1 Testing matrix and evidence mapping for functional, integration, stability, and exception-path evaluation
  - `fig-7-2-coverage-map.svg`：第7章第7.3节第Z页（待最终PDF页码）- Figure 7-2 Coverage map linking research questions, hypotheses, metrics, and data sources
- 图片在论文中的角色说明：
  - `fig-7-1-testing-matrix.svg`：测试矩阵图；原始编号/题注：Figure 7-1. Testing matrix and evidence mapping for functional, integration, stability, and exception-path evaluation.
  - `fig-7-2-coverage-map.svg`：研究问题覆盖图；原始编号/题注：Figure 7-2. Coverage map linking research questions, hypotheses, metrics, and data sources.
- 设计备注：
  - 左右双图
  - 图下只留一句话
  - 蓝紫配色
  - 可与结果页衔接

### 08-12-并发结果与主链路稳定性
- 幻灯片标题：并发结果与主链路稳定性
- 核心要点：
  - 五档成功率100%
  - 吞吐随并发上升
  - p95 保持平稳
  - 主链路稳定成立
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `sec-8-1-1-throughput-vs-concurrency.svg`：第8章第8.1.1节第Z页（待最终PDF页码）- Throughput vs Concurrency 柱状图截图
  - `sec-8-1-1-p95-latency-vs-concurrency.svg`：第8章第8.1.1节第Z页（待最终PDF页码）- P95 Latency vs Concurrency 柱状图截图
- 图片在论文中的角色说明：
  - `sec-8-1-1-throughput-vs-concurrency.svg`：并发吞吐结果图；原始编号/题注：8.1.1 Mermaid 图 title=Throughput vs Concurrency.
  - `sec-8-1-1-p95-latency-vs-concurrency.svg`：P95 时延结果图；原始编号/题注：8.1.1 Mermaid 图 title=P95 Latency vs Concurrency.
- 设计备注：
  - 双图并列
  - 数字只保留结论
  - 绿色强调100%
  - 可与下一页合并

### 08-13-四组漂移测试协议与结果
- 幻灯片标题：四组漂移测试协议与结果
- 核心要点：
  - 四组共享统一预算
  - 不采用 teacher forcing
  - Baseline C 整体最佳
  - Proposed 优于 A/B
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `sec-7-1-2-four-group-drift-overall.svg`：第7章第7.1.2节第Z页（待最终PDF页码）- Four-group drift benchmark overall results 图
  - `sec-7-1-2-four-group-drift-by-type.svg`：第7章第7.1.2节第Z页（待最终PDF页码）- Four-group drift benchmark results by fact type 图
- 图片在论文中的角色说明：
  - `sec-7-1-2-four-group-drift-overall.svg`：四组总体结果图；对应 Table 7-3，突出 correct / contradiction / ambiguous 与 non-contradiction。
  - `sec-7-1-2-four-group-drift-by-type.svg`：按 Fact / Rule / State / Causal 拆分的准确率热力图；对应 Table 7-4。
- 设计备注：
  - 左协议右结果，右侧上下双图
  - 左侧只保留协议与组定义
  - 明确写出 Baseline C 最优
  - 必讲页

### 08-14-RQ回答与成熟度画像
- 幻灯片标题：RQ回答与成熟度画像
- 核心要点：
  - RQ1 支持
  - RQ2 部分支持
  - RQ3 部分支持
  - 证据层级清晰
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `sec-8-1-4-success-rate-funnel.svg`：第8章第8.1.4节第Z页（待最终PDF页码）- Success Rate Across Evidence Layers 柱状图截图
- 图片在论文中的角色说明：
  - `sec-8-1-4-success-rate-funnel.svg`：成熟度漏斗图；原始编号/题注：8.1.4 Mermaid 图 title=Success Rate Across Evidence Layers.
- 设计备注：
  - 单图大字版
  - 右侧列出RQ结论
  - 不做复杂转场
  - 必讲页

### 09-15-讨论、局限与风险
- 幻灯片标题：讨论、局限与风险
- 核心要点：
  - 文本链路已稳定
  - 视频链路待收敛
  - 问卷证据未闭环
  - 边界需显式说明
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - 无（文字页）
- 图片在论文中的角色说明：
  - 无
- 设计备注：
  - 纯文字页
  - 用红黄绿标签
  - 适合超时删减
  - 不加动画

### 10-16-结论与未来工作
- 幻灯片标题：结论与未来工作
- 核心要点：
  - 完成闭环式研究
  - 沉淀工程模式
  - 保留证据边界
  - 后续先收敛风险
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `sec-8-1-4-success-rate-funnel.svg`：第8章第8.1.4节第Z页（待最终PDF页码）- Success Rate Across Evidence Layers 柱状图截图
  - `fig-5-1-system-architecture.svg`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-1 System architecture linking frontend orchestration, backend route handlers, and external multimodal services
- 图片在论文中的角色说明：
  - `sec-8-1-4-success-rate-funnel.svg`：阶段成熟度总结图；原始编号/题注：8.1.4 Mermaid 图 title=Success Rate Across Evidence Layers.
  - `fig-5-1-system-architecture.svg`：回扣系统贡献总图；原始编号/题注：Figure 5-1. System architecture linking frontend orchestration, backend route handlers, and external multimodal services.
- 设计备注：
  - 左结论右展望
  - 末页回扣首图
  - 可加致谢一句
  - 必讲页

## 3.1 核心交互工作流拆解（附加章节）

> 说明：本章节不纳入 10 分钟主线总时长，用于详细展示“从选择语言、填写 API 到运行与回顾”的真实交互链路。版式统一采用“左交互 / 右逻辑”双栏，仅在关键节点保留运行视频位置。

### 11-17-交互总览：从语言选择到开始游戏
- 幻灯片标题：交互总览：从语言选择到开始游戏
- 核心要点：
  - 先选语言
  - 再配三类模型
  - 测试通过再继续
  - 完成世界与角色设定
  - 点击开始进入主循环
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-6-2-configuration-entry-interface.png`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-2 Configuration entry interface for text, image, and video model setup before runtime validation
  - `fig-6-1-implementation-pipeline.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-1 Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability
- 图片在论文中的角色说明：
  - `fig-6-2-configuration-entry-interface.png`：配置入口锚点；原始编号/题注：Figure 6-2. Configuration entry interface for text, image, and video model setup before runtime validation.
  - `fig-6-1-implementation-pipeline.svg`：从配置到运行的总闭环图；原始编号/题注：Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.
- 对应算法/代码逻辑：
  - 左栏步骤：`LanguageSetup` 选择语言，`ApiSetup` 填写 Key 并执行 `testConnection()`，`GameSetup` 选择世界/角色/章节并点击 `startGame()`
  - 右栏锚点：`src/App.tsx`、`src/components/setup/LanguageSetup.tsx`、`src/components/setup/ApiSetup.tsx`、`src/components/setup/GameSetup.tsx`
- 设计备注：
  - 左流程右代码
  - 前置步骤压成总览
  - 不放视频
  - 作为扩展章节入口

### 11-18-首轮启动：初始化与结构化落地
- 幻灯片标题：首轮启动：初始化与结构化落地
- 核心要点：
  - Begin 触发 startGame
  - 首轮请求先建世界
  - 提取 JSON 落结构化状态
  - 规则地图选项同步初始化
  - 首轮失败仅有限重试
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `fig-6-1-implementation-pipeline.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-1 Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability
  - `fig-6-5-state-mapping.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-5 Mapping between player-facing narrative output and backend structured state updates
  - `fig-5-2-main-runtime-interface.png`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-2 Main game runtime interface and state panels
- 图片在论文中的角色说明：
  - `fig-6-1-implementation-pipeline.svg`：实现主链起点；原始编号/题注：Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.
  - `fig-6-5-state-mapping.svg`：首轮文本到状态的映射关系；原始编号/题注：Figure 6-5. Mapping between player-facing narrative output and backend structured state updates.
  - `fig-5-2-main-runtime-interface.png`：首轮可交互界面锚点；原始编号/题注：Figure 5-2. Main game runtime interface and state panels (existing project screenshot).
- 对应算法/代码逻辑：
  - 左栏步骤：用户点击 Begin 后进入首轮加载，随后看到首段剧情、规则、地图与 options
  - 右栏锚点：`useGameActions.startGame()` 中 `setSetupStep('playing')`、`buildStartGamePrompt()`、`callAI()`、`JSON.parse()`、`setGameState()`、`setOptions()`
- 设计备注：
  - 左界面右数据流
  - 预留运行视频位
  - 视频放左下角
  - 合并首轮两页

### 11-19-首轮图像生成与首段视频任务
- 幻灯片标题：首轮图像生成与首段视频任务
- 核心要点：
  - next_static_prompt 触发出图
  - 先写 storyboard 占位
  - 以首帧创建视频任务
  - 按复杂度控制时长
  - 失败时保留静态图
- 预计讲解时长：0.5 分钟
- 需插入的图片清单：
  - `fig-5-3-core-interaction-workflow.svg`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-3 Core interaction workflow from structured prompting to multimodal completion and graceful fallback
  - `fig-6-3-review-journey-interface.png`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-3 Review journey interface showing storyboard accumulation and stitched multimodal assets
- 图片在论文中的角色说明：
  - `fig-5-3-core-interaction-workflow.svg`：首轮多模态异步链路总览；原始编号/题注：Figure 5-3. Core interaction workflow from structured prompting to multimodal completion and graceful fallback.
  - `fig-6-3-review-journey-interface.png`：storyboard 项最终落点；原始编号/题注：Figure 6-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.
- 对应算法/代码逻辑：
  - 左栏步骤：用户先看到文本，随后场景图和视频逐步回填
  - 右栏锚点：`generateImage()`、`generateVideo()`、`newStoryboardItem`、`videoUrl: 'pending'|'failed'`
- 设计备注：
  - 左时间线右调用链
  - 预留运行视频位
  - 可叠加 pending 标识
  - 强调异步非阻塞

### 11-20-单轮闭环：输入、Prompt与状态更新
- 幻灯片标题：单轮闭环：输入、Prompt与状态更新
- 核心要点：
  - 选项与自由输入并存
  - history 与 Prompt 同步组装
  - JSON 输出驱动状态更新
  - 界面与章节同轮回写
  - warning 与 ending 即时判定
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `fig-5-4-ui-ux-wireframe.svg`：第5章第5.4节第Z页（待最终PDF页码）- Figure 5-4 UI/UX wireframe showing the narrative viewport, free interaction area, and state panels
  - `fig-6-4-single-turn-sequence.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-4 Single-turn interaction sequence from player action to state update and UI feedback
  - `fig-5-5-dynamic-memory-flow.svg`：第5章第5.4节第Z页（待最终PDF页码）- Figure 5-5 Dynamic memory flow retrieval with recency, relevance, and importance weighting
  - `fig-6-5-state-mapping.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-5 Mapping between player-facing narrative output and backend structured state updates
  - `fig-7-3-logging-evidence-sample.png`：第7章第7.2节第Z页（待最终PDF页码）- Figure 7-3 Structured logging sample with traceable fields used for testing evidence collection and audit
- 图片在论文中的角色说明：
  - `fig-5-4-ui-ux-wireframe.svg`：交互输入区锚点；原始编号/题注：Figure 5-4. UI/UX wireframe showing the narrative viewport, free interaction area, and state panels.
  - `fig-6-4-single-turn-sequence.svg`：单回合时序主图；原始编号/题注：Figure 6-4. Single-turn interaction sequence from player action to state update and UI feedback.
  - `fig-5-5-dynamic-memory-flow.svg`：记忆回注与上下文控制图；原始编号/题注：Figure 5-5. Dynamic memory flow retrieval with recency, relevance, and importance weighting.
  - `fig-6-5-state-mapping.svg`：narrative 到结构化状态映射；原始编号/题注：Figure 6-5. Mapping between player-facing narrative output and backend structured state updates.
  - `fig-7-3-logging-evidence-sample.png`：状态与异常可审计锚点；原始编号/题注：Figure 7-3. Structured logging sample with traceable fields used for testing evidence collection and audit.
- 对应算法/代码逻辑：
  - 左栏步骤：用户在 `MainGameUI` 中点击选项或输入自定义动作，随后看到剧情、状态、地图与章节同步变化
  - 右栏锚点：`handleAction()`、`updatedHistory`、`buildActionPrompt()`、`callAI()`、`data.update`、`setGameState()`、`setOptions()`
- 设计备注：
  - 左界面右闭环
  - 预留运行视频位
  - 录屏适合展示单轮动作
  - 合并中间四页

### 11-21-异步回填、失败降级与回顾成片
- 幻灯片标题：异步回填、失败降级与回顾成片
- 核心要点：
  - 图像视频后台继续回填
  - 失败时沿用上一帧
  - storyboard 持续累积
  - review 汇总脚本与分镜
  - join 生成最终成片
- 预计讲解时长：1.0 分钟
- 需插入的图片清单：
  - `fig-5-3-core-interaction-workflow.svg`：第5章第5.1节第Z页（待最终PDF页码）- Figure 5-3 Core interaction workflow from structured prompting to multimodal completion and graceful fallback
  - `fig-6-1-implementation-pipeline.svg`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-1 Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability
  - `fig-6-3-review-journey-interface.png`：第6章第6.1节第Z页（待最终PDF页码）- Figure 6-3 Review journey interface showing storyboard accumulation and stitched multimodal assets
- 图片在论文中的角色说明：
  - `fig-5-3-core-interaction-workflow.svg`：异步链路与降级路径总览；原始编号/题注：Figure 5-3. Core interaction workflow from structured prompting to multimodal completion and graceful fallback.
  - `fig-6-1-implementation-pipeline.svg`：同步/异步双链路分工；原始编号/题注：Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.
  - `fig-6-3-review-journey-interface.png`：最终回顾旅程页锚点；原始编号/题注：Figure 6-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.
- 对应算法/代码逻辑：
  - 左栏步骤：用户继续游戏时后台补齐图像视频，结局后进入 Review 浏览脚本与分镜并查看最终拼接视频
  - 右栏锚点：`imagePromise`、`videoPromise`、`Promise.all()`、`ReviewScreen`、`videoProgress`、`joinVideos()`、`/api/video/join`
- 设计备注：
  - 左体验右聚合
  - 预留运行视频位
  - 展示 pending 到成片
  - 作为扩展章节收束页

## 3.2 主线逐页详细内容锚点

### 00-01-封面
- 页内文案（均衡型）：
  - What-if：多模态互动叙事系统
  - 最终答辩
  - 作者与学院信息
  - 指导教师信息
  - 汇报日期
- 口播稿摘要：
  - 用一句话定义研究对象与目标，说明本次汇报将围绕“问题、方案、证据、结论”四段展开。
- 过渡句锚点：
  - 接下来先说明为何这个问题值得做。

### 02-02-研究背景与问题空间
- 页内文案（均衡型）：
  - 固定分支可扩展性差
  - 多模态编排复杂度高
  - 长轮交互易上下文漂移
  - 外部接口波动不可避免
  - 需要可观测与可恢复闭环
- 口播稿摘要：
  - 强调本项目不是“单次生成效果展示”，而是“可持续交互系统工程问题”，核心难点在编排、稳定性与证据追溯。
- 过渡句锚点：
  - 基于这个问题空间，我们把目标拆成了三个研究问题。

### 02-03-研究目标与研究问题
- 页内文案（均衡型）：
  - 总目标：稳定多模态闭环
  - RQ1：闭环是否稳定
  - RQ2：方案是否有量化收益
  - RQ3：长轮是否保持一致
  - RQ4 本轮不启用
- 口播稿摘要：
  - 明确只回答 RQ1-RQ3，并采用保守证据口径，避免超出样本与工件能力做外推。
- 过渡句锚点：
  - 接下来说明为回答这些问题采用的方法。

### 04-04-研究方法与实验设计
- 页内文案（均衡型）：
  - Mixed Methods（定量主导）
  - 日志与回放作为证据主线
  - 三组策略对照
  - 并发/回归/对照三类实验
  - 指标统一到成功率与时延
- 口播稿摘要：
  - 解释为何选混合方法，并强调“统一日志字段 + 可复核工件”是后续结论成立前提。
- 过渡句锚点：
  - 方法确定后，我们先看系统方案如何支撑这些验证。

### 05-05-系统总体架构
- 页内文案（均衡型）：
  - 前端：交互与状态编排
  - 后端：路由与任务调度
  - 文本先反馈保障响应
  - 图像视频异步补齐
  - 全链路日志追踪
- 口播稿摘要：
  - 用“先可用、后完整”解释架构取舍，指出该策略是保障 10 分钟演示稳定性的核心工程决策。
- 过渡句锚点：
  - 总体架构之后，进一步看单轮是如何执行的。

### 05-06-核心交互工作流
- 页内文案（均衡型）：
  - 输入进入结构化提示
  - 文本链路先返回结果
  - 状态库立即更新界面
  - 图像视频异步回填
  - 异常触发降级路径
- 口播稿摘要：
  - 用一轮请求说明“同步主链路 + 异步多模态”的职责分离，突出失败不阻塞主交互。
- 过渡句锚点：
  - 为了支撑长轮稳定，还需要记忆流策略。

### 05-07-动态记忆流机制
- 页内文案（均衡型）：
  - 原子事件持续写入
  - 近因上下文优先保留
  - 语义相关片段召回
  - 关键事件重要性加权
  - Top-K 回注控制成本
- 口播稿摘要：
  - 说明该机制目标是“抑制漂移与膨胀”，并强调当前证据支持优于全量拼接基线。
- 过渡句锚点：
  - 方案之后看落地实现与运行闭环。

### 06-08-实现流水线与配置入口
- 页内文案（均衡型）：
  - 配置入口先做合法性校验
  - 主交互链路低时延
  - 多模态链路后台异步执行
  - 关键事件统一写日志
  - 回顾资产最终聚合
- 口播稿摘要：
  - 强调实现阶段把“可运行”推进为“可验证、可追踪、可回放”。
- 过渡句锚点：
  - 继续看用户可见层面的闭环结果。

### 06-09-运行界面与回顾闭环
- 页内文案（均衡型）：
  - 主界面完成输入输出闭环
  - 状态变化即时可见
  - 回顾页聚合分镜与视频
  - 前后端状态映射可审计
  - 支撑结果复查与答辩追问
- 口播稿摘要：
  - 从用户视角说明系统可用性，从工程视角说明状态与日志可复核性。
- 过渡句锚点：
  - 实现完成后，关键在于修复是否真正有效。

### 06-10-关键修复与工程收益
- 页内文案（均衡型）：
  - 白屏与容错路径收敛
  - 请求竞态风险下降
  - 配置错误前置拦截
  - 日志诊断能力增强
  - 修复收益可被回归验证
- 口播稿摘要：
  - 用问题簇视角总结“修复不是补丁堆叠，而是工程成熟度提升”。
- 过渡句锚点：
  - 接下来进入测试框架，说明如何验证这些收益。

### 07-11-测试框架与证据链
- 页内文案（均衡型）：
  - 功能/集成/稳定/异常四层
  - 测试目标与证据一一映射
  - RQ-Hypothesis-Metric 对齐
  - 工件统一沉淀到结果目录
  - 可复核可追踪可回放
- 口播稿摘要：
  - 说明测试不是“跑通即止”，而是为结果章建立可复查证据链。
- 过渡句锚点：
  - 在这个框架下，先看并发主链路结果。

### 08-12-并发结果与主链路稳定性
- 页内文案（均衡型）：
  - 并发 1/2/4/8/16 全部成功
  - 吞吐随并发提升
  - p95 时延无失控上升
  - 主链路稳定性成立
  - 结论仅限当前测试边界
- 口播稿摘要：
  - 强调“稳定成立”是文本主链路层面结论，不外推为全模态全路径稳定。
- 过渡句锚点：
  - 仅看并发不够，还需看四组漂移测试的正式排序结果。

### 08-13-四组漂移测试协议与结果
- 页内文案（均衡型）：
  - 共享 seed turn 与 user script
  - 统一 Top-5 历史召回预算
  - 不采用 teacher forcing
  - Baseline C overall 最佳
  - Proposed 优于 Baseline A/B
- 口播稿摘要：
  - 先说明测试如何保证公平，再用总体结果图和按类型热力图给出正式排序，强调 Baseline C 最强、Proposed 次之。
- 过渡句锚点：
  - 基于这一正式结果，再统一回答研究问题与结论边界。

### 08-14-RQ回答与成熟度画像
- 页内文案（均衡型）：
  - RQ1：支持
  - RQ2：部分支持
  - RQ3：部分支持
  - 系统层稳定度高
  - 用户证据层待补全
- 口播稿摘要：
  - 用分级结论收束结果章，并重申证据层成熟度差异。
- 过渡句锚点：
  - 最后给出局限与未来工作的边界化说明。

### 09-15-讨论、局限与风险
- 页内文案（均衡型）：
  - 文本链路稳定可用
  - 视频链路仍有残留风险
  - 问卷有效评分尚不足
  - 结论不跨证据外推
  - 后续以风险收敛为先
- 口播稿摘要：
  - 主动给出边界与风险，体现学术答辩的稳健口径。
- 过渡句锚点：
  - 在边界明确的前提下，总结贡献与下一步路线。

### 10-16-结论与未来工作
- 页内文案（均衡型）：
  - 完成问题到证据的闭环
  - 沉淀可迁移工程模式
  - 结论边界已显式标注
  - 下一步优先收敛高风险链路
  - 继续补全用户证据层
- 口播稿摘要：
  - 用“贡献-边界-路线”三句式收尾，保证结论稳健且可执行。
- 过渡句锚点：
  - 我的汇报结束，欢迎老师提问。

## 3.3 核心交互拆页详细内容锚点

### 11-17-交互总览：从语言选择到开始游戏
- 页内文案（均衡型）：
  - 语言选择决定全局文案
  - API 页面配置三类模型
  - 连接测试通过后继续
  - 世界角色章节逐步设置
  - Begin 按钮进入主循环
- 口播稿摘要：
  - 先用一页交代用户在真正进入剧情前完成的准备动作，说明后续拆页都建立在这条前置链路之上。
- 过渡句锚点：
  - 前置完成后，真正的运行阶段从点击 Begin 开始。

### 11-18-首轮启动：初始化与结构化落地
- 页内文案（均衡型）：
  - Begin 触发 startGame
  - intro message 先写 history
  - buildStartGamePrompt 建世界
  - JSON 落地规则地图选项
  - 首轮失败仅有限重试
- 口播稿摘要：
  - 这里把原来的“首轮初始化”和“首轮结构化解析”合并起来讲，重点说明用户第一次看到的世界，其实是从一次结构化首轮请求中整体建立出来的。
- 过渡句锚点：
  - 文字先到位后，系统才继续补场景图和视频。

### 11-19-首轮图像生成与首段视频任务
- 页内文案（均衡型）：
  - next_static_prompt 先生成场景图
  - storyboard 写入占位项
  - 视频任务以首帧继续扩展
  - complexity 控制片段时长
  - 失败则保留静态图
- 口播稿摘要：
  - 这页重点讲“文本先返回、媒体后补齐”的真正实现细节，以及为什么要把 storyboard 占位提前写入。
- 过渡句锚点：
  - 首轮完成后，玩家就可以开始真正的动作输入。

### 11-20-单轮闭环：输入、Prompt与状态更新
- 页内文案（均衡型）：
  - 选项与自由输入共存
  - history 与 Prompt 同时组装
  - JSON 返回 narrative 与 update
  - 状态章节界面同步回写
  - warning 与 ending 同轮判定
- 口播稿摘要：
  - 这页把原来的四页压成一个完整单轮闭环，从用户输入开始，一直讲到 Prompt 组装、结构化输出、状态更新和界面回写。
- 过渡句锚点：
  - 界面先更新后，图像和视频还会继续在后台回填。

### 11-21-异步回填、失败降级与回顾成片
- 页内文案（均衡型）：
  - 图像视频在后台持续回填
  - 失败时沿用上一帧
  - storyboard 持续累积过程
  - Review 汇总 script 与分镜
  - join 输出最终成片
- 口播稿摘要：
  - 这页把“异步回填”和“回顾成片”合并起来讲，强调系统的价值不只是能玩，还能把全过程沉淀为最终可回放资产。
- 过渡句锚点：
  - 这一组拆页讲完后，就能回到主线页继续讲测试与结果。

## 4. 图片素材索引表

> 说明：当前按论文章节出现顺序预排序；获得最终论文 PDF 后，将按实际页码升序重排，不改素材文件名。

| 预排序 | 引用名 | 论文定位 | 原始编号/题注 | 图片角色 | 对应幻灯片 | 相对路径（相对 assets/） | 素材状态 |
|---:|---|---|---|---|---|---|---|
| 01 | fig-2-1-problem-space-comparison.svg | 第2章第2.7节第Z页（待最终PDF页码）- Figure 2-1 Problem space comparison | Figure 2-1. Problem space comparison between traditional branching text games and the What-if dynamic generation system. | 问题空间对照图 | 02-02 | fig-2-1-problem-space-comparison.svg | 占位待导出 |
| 02 | fig-4-1-user-decision-dwell-time.svg | 第4章第4.2.2节第Z页（待最终PDF页码）- Figure 4-1 User Decision Dwell Time | Figure 4-1. User Decision Dwell Time across six participant profiles. | 用户测试图 | 04-04 | fig-4-1-user-decision-dwell-time.svg | 已复制 |
| 03 | fig-5-1-system-architecture.svg | 第5章第5.1节第Z页（待最终PDF页码）- Figure 5-1 System architecture | Figure 5-1. System architecture linking frontend orchestration, backend route handlers, and external multimodal services. | 系统架构图 | 05-05, 10-16 | fig-5-1-system-architecture.svg | 占位待导出 |
| 04 | fig-5-2-main-runtime-interface.png | 第5章第5.1节第Z页（待最终PDF页码）- Figure 5-2 Main runtime interface | Figure 5-2. Main game runtime interface and state panels (existing project screenshot). | 主界面截图 | 00-01, 05-05, 11-18, 11-20 | fig-5-2-main-runtime-interface.png | 已复制 |
| 05 | fig-5-3-core-interaction-workflow.svg | 第5章第5.1节第Z页（待最终PDF页码）- Figure 5-3 Core interaction workflow | Figure 5-3. Core interaction workflow from structured prompting to multimodal completion and graceful fallback. | 工作流图 | 05-06, 11-19, 11-21 | fig-5-3-core-interaction-workflow.svg | 占位待导出 |
| 06 | fig-5-4-ui-ux-wireframe.svg | 第5章第5.4节第Z页（待最终PDF页码）- Figure 5-4 UI/UX wireframe | Figure 5-4. UI/UX wireframe showing the narrative viewport, free interaction area, and state panels. | 界面线框图 | 06-09, 11-20 | fig-5-4-ui-ux-wireframe.svg | 占位待导出 |
| 07 | fig-5-5-dynamic-memory-flow.svg | 第5章第5.4节第Z页（待最终PDF页码）- Figure 5-5 Dynamic memory flow retrieval | Figure 5-5. Dynamic memory flow retrieval with recency, relevance, and importance weighting. | 记忆流机制图 | 05-07, 11-20 | fig-5-5-dynamic-memory-flow.svg | 占位待导出 |
| 08 | fig-6-1-implementation-pipeline.svg | 第6章第6.1节第Z页（待最终PDF页码）- Figure 6-1 Implementation pipeline | Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability. | 实现流水线图 | 06-08, 11-17, 11-18, 11-21 | fig-6-1-implementation-pipeline.svg | 占位待导出 |
| 09 | fig-6-2-configuration-entry-interface.png | 第6章第6.1节第Z页（待最终PDF页码）- Figure 6-2 Configuration entry interface | Figure 6-2. Configuration entry interface for text, image, and video model setup before runtime validation. | 配置界面截图 | 06-08, 11-17 | fig-6-2-configuration-entry-interface.png | 已复制 |
| 10 | fig-6-3-review-journey-interface.png | 第6章第6.1节第Z页（待最终PDF页码）- Figure 6-3 Review journey interface | Figure 6-3. Review journey interface showing storyboard accumulation and stitched multimodal assets. | 回顾旅程截图 | 06-09, 11-19, 11-21 | fig-6-3-review-journey-interface.png | 已复制 |
| 11 | fig-6-4-single-turn-sequence.svg | 第6章第6.1节第Z页（待最终PDF页码）- Figure 6-4 Single-turn interaction sequence | Figure 6-4. Single-turn interaction sequence from player action to state update and UI feedback. | 单回合时序图 | 06-10, 11-20 | fig-6-4-single-turn-sequence.svg | 占位待导出 |
| 12 | fig-6-5-state-mapping.svg | 第6章第6.1节第Z页（待最终PDF页码）- Figure 6-5 Mapping between player-facing narrative output and backend structured state updates | Figure 6-5. Mapping between player-facing narrative output and backend structured state updates. | 状态映射图 | 06-09, 11-18, 11-20 | fig-6-5-state-mapping.svg | 占位待导出 |
| 13 | fig-7-1-testing-matrix.svg | 第7章第7.1节第Z页（待最终PDF页码）- Figure 7-1 Testing matrix and evidence mapping | Figure 7-1. Testing matrix and evidence mapping for functional, integration, stability, and exception-path evaluation. | 测试矩阵图 | 07-11 | fig-7-1-testing-matrix.svg | 占位待导出 |
| 14 | fig-7-2-coverage-map.svg | 第7章第7.3节第Z页（待最终PDF页码）- Figure 7-2 Coverage map linking research questions, hypotheses, metrics, and data sources | Figure 7-2. Coverage map linking research questions, hypotheses, metrics, and data sources. | 覆盖关系图 | 07-11 | fig-7-2-coverage-map.svg | 占位待导出 |
| 15 | fig-7-3-logging-evidence-sample.png | 第7章第7.2节第Z页（待最终PDF页码）- Figure 7-3 Structured logging sample | Figure 7-3. Structured logging sample with traceable fields used for testing evidence collection and audit. | 日志样例截图 | 06-10, 11-20 | fig-7-3-logging-evidence-sample.png | 已复制 |
| 16 | sec-8-1-1-throughput-vs-concurrency.svg | 第8章第8.1.1节第Z页（待最终PDF页码）- Throughput vs Concurrency 柱状图截图 | 8.1.1 Mermaid 图 title=Throughput vs Concurrency. | 并发吞吐图 | 08-12 | sec-8-1-1-throughput-vs-concurrency.svg | 占位待导出 |
| 17 | sec-8-1-1-p95-latency-vs-concurrency.svg | 第8章第8.1.1节第Z页（待最终PDF页码）- P95 Latency vs Concurrency 柱状图截图 | 8.1.1 Mermaid 图 title=P95 Latency vs Concurrency. | 并发时延图 | 08-12 | sec-8-1-1-p95-latency-vs-concurrency.svg | 占位待导出 |
| 18 | sec-7-1-2-four-group-drift-overall.svg | 第7章第7.1.2节第Z页（待最终PDF页码）- Four-group drift benchmark overall results 图 | Table 7-3. Four-group drift benchmark overall results. | 四组总体结果图 | 08-13 | sec-7-1-2-four-group-drift-overall.svg | 已生成 |
| 19 | sec-7-1-2-four-group-drift-by-type.svg | 第7章第7.1.2节第Z页（待最终PDF页码）- Four-group drift benchmark results by fact type 图 | Table 7-4. Four-group drift benchmark results by fact type. | 按类型拆分热力图 | 08-13 | sec-7-1-2-four-group-drift-by-type.svg | 已生成 |
| 20 | sec-8-1-4-success-rate-funnel.svg | 第8章第8.1.4节第Z页（待最终PDF页码）- Success Rate Across Evidence Layers 柱状图截图 | 8.1.4 Mermaid 图 title=Success Rate Across Evidence Layers. | 成熟度漏斗图 | 08-14, 10-16 | sec-8-1-4-success-rate-funnel.svg | 占位待导出 |

## 5. 最终制作建议
- 答辩配色建议：主色深蓝，辅助色青蓝，风险项用橙红。
- 字体建议：标题黑体，正文微软雅黑，数字与图注保持统一。
- 动画建议：仅用淡入、擦除，不使用旋转和弹跳。
- 图片替换原则：只替换同角色素材，不改页间叙事顺序。
- 回填顺序建议：先补最终 PDF 页码，再把占位素材替换为真实高清图。
