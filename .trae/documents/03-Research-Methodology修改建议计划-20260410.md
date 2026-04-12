# 03 Research Methodology 修改建议计划

## Summary

本轮计划聚焦 `docs/thesis/03-research-methodology.md` 的定向重构，并按需同步清理与其直接联动的图表、目录清单、摘要、实现/结果章交叉引用以及回应信表述。目标不是扩大方法章篇幅，而是在现有 `3.1–3.5` 框架内系统修复五类问题：第一，彻底移除“问卷模板已准备但未形成有效样本”的未完成声明，把方法主线明确确立为“系统日志与工件驱动的客观评估”；第二，补足 `drift_flag / drift_rate` 与人工复核的操作化定义与标注协议，避免把构造测量写成黑盒；第三，按用户已确认的范围，整节删除 `3.2.2 Exploratory Case Studies`、`Figure 3-1` 及相关停留时间描述；第四，弱化 `Pragmatism` 研究哲学帽子，改为从 `Design Science + Empirical Software Engineering` 直接展开；第五，为 `最近约 15 条事件` 与 `Top-5` 召回规模补入参数设定依据。执行后，方法章应形成更自信、更工程化、更符合计算机实证论文风格的方法论叙述，同时与 `06-testing.md`、`07-results-evaluation.md`、`Response-Letter.md` 及前置摘要保持一致。

## Current State Analysis

### 1. 目标文件与联动范围

- 主修改文件已确认存在：`docs/thesis/03-research-methodology.md`
- 由于用户已明确要求“删掉 Figure 3-1 及相关描述”，且当前工作区中该图已进入图表清单与素材清单，因此本轮至少还会联动：
  - `docs/thesis/front-matter.md`
  - `docs/thesis/images/README.md`
  - `docs/thesis/images/fig-3-1-user-decision-dwell-time.svg`
  - `docs/thesis/images_en/fig-3-1-user-decision-dwell-time+en.svg`
- 由于用户已明确要求同步更新回应信，因此本轮还将联动：
  - `docs/thesis/Response-Letter.md`
- 经检索，删除 `3.2.2 / Figure 3-1` 后仍会留下显式交叉引用或语义残留的正文文件还包括：
  - `docs/thesis/05-implementation.md`
  - `docs/thesis/07-results-evaluation.md`
  - `docs/thesis/00-abstract.md`

### 2. 当前 `03-research-methodology.md` 的真实问题

#### 2.1 `3.2.2` 与 Figure 3-1 的问题

- 当前 `3.2.2 Exploratory Case Studies` 仍完整保留 `N=6`、玩家画像、平均停留时间与个案叙述，并以 `Figure 3-1` 呈现 dwell time 差异。
- 该节虽然已经把自己降格为“边界行为线索”，但依然保留了大量与核心 RQ 无直接因果关系的停留时间描述，因此继续存在“像在凑工作量”的风险。
- 该图不仅存在于方法章正文，还进入了：
  - `front-matter.md` 的图表清单；
  - `images/README.md` 的素材要求；
  - `Response-Letter.md` 对审稿意见的回应；
  - `05-implementation.md` 与 `07-results-evaluation.md` 中对“探索性个案”的三角互证表述。

#### 2.2 `3.3` 的问题

- 当前 `3.3 Data Analysis` 仍含有明显不利表述：
  - “角色一致性当前不依赖 LLM-as-a-Judge”
  - “主要通过失败样本人工复核”
  - “仓库虽然保留了 Likert 问卷模板，但当前未形成可用于统计推断的有效回填数据”
- 这些表述一方面把方法论主动写成“半成品”，另一方面又与现有 `06-testing.md`、`07-results-evaluation.md` 以及测试脚本已采用 `qwen-plus` 作为独立 judge 的事实发生口径冲突。
- 当前 `3.3` 对 `drift_flag / drift_rate` 的定义仍停留在“启发式判定 + 失败样本复盘”层面，没有把：
  - `drift_flag` 是怎样构造的；
  - 人工复核在何处介入；
  - 人工复核究竟承担“正式测量”还是“误差解释”角色；
  - 单标注者局限如何处理；
  清楚地写成协议化描述。

#### 2.3 `3.4` 的问题

- 当前 `3.4 Research Philosophy and Strategy` 仍以 “Pragmatism（实用主义）作为研究哲学” 起笔，确实偏文科化、帽子过大。
- 同节有效性威胁段落仍保留：
  - `user_survey.csv` 模板
  - `Likert` 问卷
  - “有效样本不足”
  这与用户要求的“把方法主线坚定确立为 system-centric log analysis”正面冲突。
- 当前构造有效性段虽然提到 `drift_rate`、人工审阅、规则/状态冲突检查，但尚未明确“人工复核只是对启发式代理指标的补充解释，而非唯一主观判定来源”，也没有框定单人复核的局限性。

#### 2.4 `3.5` 的问题

- 当前 `3.5` 已经具备 `Baseline A/B/C/Proposed` 四组结构，但“最近约 15 条事件”与 “Top-5 候选记忆”仍像 magic numbers 直接出现，没有给出方法依据。
- 这两个参数在项目中显然承担真实实验约束角色，因为它们与统一最近窗口和统一召回预算直接绑定；但正文尚未说明它们为什么足以代表轻量治理的固定预算，也没有把它们与 token 限制、可比性控制和工程时延约束关联起来。

### 3. 与其他章节的现成支撑和冲突

#### 3.1 已有支撑

- `docs/thesis/06-testing.md` 已将方法主线写成“结构化日志 + A/B/C/Proposed 工件 + 独立 `qwen-plus` judge”的系统证据框架。
- `docs/thesis/07-results-evaluation.md` 已把 `drift_rate` 明确降格为启发式失稳信号，而不是深层叙事质量的充分证明。
- `docs/thesis/01-introduction.md` 已把 `RQ3` 的主观概念操作化为 `drift_rate`、章节/轮次连续性失稳信号、`coherence_score_1_5`、`persona_retention_score_1_5`、`recurrence_rate` 与 `recovery_success_rate`。

#### 3.2 当前冲突

- 方法章当前仍写“角色一致性当前不依赖 LLM-as-a-Judge”，而测试章/结果章/脚本均已采用独立 judge，这是一处最高优先级口径冲突。
- 方法章当前仍保留探索性个案与 Figure 3-1，而用户已明确要求整节删除；因此 `05-implementation.md`、`07-results-evaluation.md`、`Response-Letter.md` 中依赖该节建立的“个案三角互证”将同步失效，必须改写。
- `00-abstract.md` 当前仍写“定性部分基于失败样本复盘、日志回放分析与探索性个案观察”，若删除 `3.2.2` 而不同步摘要，会形成方法章与摘要不一致。

## Proposed Changes

### 1. 修改 `docs/thesis/03-research-methodology.md`

#### 1.1 重写 `3.1 Research Design`

- 保留 “Mixed Methods（定量为主、定性为辅）” 的基本框架，但把定性部分收束为：
  - 失败样本复盘；
  - 日志回放解释；
  - 异常路径根因分析；
  不再把“探索性个案”作为正式方法要素之一。
- 明确本研究的证据中心是系统日志、实验工件与脚本化评估，而非用户主观问卷。

#### 1.2 重写 `3.2 Data Collection`

- 保留 `3.2.1 Experiments`，强化 `System Logs` 是核心采集对象与一等证据来源的表述。
- 整节删除 `3.2.2 Exploratory Case Studies`，包括：
  - 小样本 `N=6` 的限制声明；
  - 玩家画像；
  - dwell time 数值；
  - `Figure 3-1` 图注与图像引用。
- 删除后，需要让 `3.2` 的收束更明确：本章的数据采集只包括系统运行实验、日志回放、脚本化长轮消融、并发压测与回归复测，不再给读者留下“方法里还混着一个用户研究小分支”的印象。

#### 1.3 重写 `3.3 Data Analysis`

- 把“正式量化证据主线”明确写成：
  - 结构化日志；
  - 并发压测工件；
  - A/B/C/Proposed 消融工件；
  - 回归复测工件；
  - 独立 `qwen-plus` judge 的脚本化语义评分。
- 全量删除所有关于：
  - `user_survey.csv`
  - `Likert` 问卷模板
  - “有效样本不足”
  - “当前未形成可用于统计推断数据”
  的表述。
- 将这些内容从“未完成缺陷”改写为“研究设计上的刻意选择”：即本研究优先使用 system-centric log analysis，是因为它更适合观察长上下文治理、状态推进、异常恢复与多模态链路时序问题。
- 在本节中为 `drift_flag / drift_rate` 和人工复核补入操作化协议框架，至少写清：
  - `drift_flag` 是基于脚本规则构造的启发式失稳信号，而非人工直接打分；
  - 它主要承担异常筛查与候选失败样本定位作用，不单独作为叙事质量的充分证明；
  - 人工复核承担的是对启发式失稳样本和边界样本的解释性复查，用于识别规则冲突、状态变量不一致与显著叙事断裂；
  - 当前若仅由作者一人复核，则必须在方法章中将其归入局限性与潜在确认偏误来源，而不是伪装成客观测量。
- 由于现有仓库中没有双标注者或 `Cohen’s Kappa` 的真实结果，本轮计划不虚构 IRR 数值；但方法章可前置写出“若后续扩展人工编码，将采用双标注与评分者间一致性检查”的协议化方向，前提是措辞保持为 future protocol 而非已完成事实。

#### 1.4 重写 `3.4 Research Philosophy and Strategy`

- 弱化或删除 `Pragmatism` 帽子，改为直接从 `Design Science` 与 `Empirical Software Engineering` 的组合展开。
- 语言上从“研究哲学”转为“研究策略与证据组织逻辑”，更贴近计算机系统工程论文的表达习惯。
- 在有效性威胁中重构“构造有效性”段：
  - 删除问卷模板及样本不足叙述；
  - 明确 `drift_rate`、章节/轮次连续性失稳信号、`coherence_score_1_5`、`persona_retention_score_1_5`、`recurrence_rate`、`recovery_success_rate` 各自承担的测量角色；
  - 承认人工复核作为补充解释环节存在单标注者偏差风险，但不让其成为主测量主线。

#### 1.5 重写 `3.5 Validation Strategy and Experiment Design`

- 保留 `Baseline A/B/C/Proposed` 的四组结构与现有实验意图，不新增实验路线。
- 为“最近约 15 条事件 + Top-5 召回”补入 1–2 句参数设定依据，建议落到三个层面：
  - 与当前模型上下文预算和 long-turn 输入规模相兼容；
  - 便于四组策略在统一窗口/统一召回预算下进行可比比较；
  - 控制检索额外开销，避免实验被极端上下文长度拖入不可比较的时延膨胀。
- 参数依据必须写成“前期原型验证与统一实验预算控制下的工程化设定”，而不是虚构网格搜索或严格最优性证明。

### 2. 删除 Figure 3-1 及图件联动

#### 2.1 修改 `docs/thesis/front-matter.md`

- 从 Figure list 中删除 `Figure 3-1. Exploratory dwell-time observations across six participant cases.`
- 检查后续图号是否需要顺延；若当前手工版目录按章独立编号、后续图号不依赖自动生成，则只删该条，不改其他图号。

#### 2.2 修改 `docs/thesis/images/README.md`

- 删除 Figure 3-1 对应的素材要求块，避免后续制作/提交时仍把该图视为论文正式资产。

#### 2.3 删除图像文件

- 删除：
  - `docs/thesis/images/fig-3-1-user-decision-dwell-time.svg`
  - `docs/thesis/images_en/fig-3-1-user-decision-dwell-time+en.svg`
- 删除前执行时需确认它们不再被任何正文文件引用。

### 3. 同步修改其他正文文件，消除被删除方法分支的残留引用

#### 3.1 修改 `docs/thesis/00-abstract.md`

- 删除或改写摘要中“定性部分基于……探索性个案观察”的表述。
- 同步收束为“失败样本复盘、日志回放分析与失效模式分析”等仍然真实存在的方法。

#### 3.2 修改 `docs/thesis/05-implementation.md`

- 删除 “Chapter 03 中的小样本探索性个案并非装饰性材料” 及其与 `5.3.2 / 5.3.4` 的互证叙述。
- 将相关段落改写为：这些问题簇来自原型联调、日志观察、长轮消融与回归测试，而不是来自单独的探索性用户个案。

#### 3.3 修改 `docs/thesis/07-results-evaluation.md`

- 删除“与 Chapter 03 的探索性个案形成明确三角互证”的表述。
- 保留结果章对问题簇收敛情况的解释，但将启发来源改写为日志驱动问题定位、回归场景设计与脚本化失效复现。

#### 3.4 修改 `docs/thesis/Response-Letter.md`

- 用户已明确要求同步更新回应信，因此需重写“核心问题4：探索性个案研究（N=6）的整合问题”相关回应。
- 回应方向应从“保留该节并重新定义用途”改为“根据最新修订，整节删除 `3.2.2` 与 Figure 3-1，并将方法主线统一收束为系统日志、实验工件与脚本化回归证据”。
- 若回应信英文部分也保留对应段落，则中英文两处都要同步。

## Assumptions & Decisions

- 用户已明确确认：`3.2.2` 最终处理方式为“整节删除”，而不是压缩保留。 
- 用户已明确确认：若删除 `Figure 3-1` 并改写方法章，`Response-Letter.md` 也应同步更新。
- 本轮不虚构不存在的多标注者、`IRR` 数值或问卷有效样本；方法章只能写真实已执行方法与真实可承认的局限。
- `qwen-plus` 作为独立 judge 的方法口径必须与 `06-testing.md`、`07-results-evaluation.md` 与现有脚本保持一致。
- `Top-5` 与“最近约 15 条事件”的依据只需写成工程化设定依据，不宣称已完成严格参数最优化研究。

## Verification

1. 检查 `docs/thesis/03-research-methodology.md`，确认 `3.2.2` 已被整节删除，且正文中不再出现 `Figure 3-1`、停留时间、玩家画像或 `N=6` 个案叙述。
2. 检查 `3.3` 与 `3.4`，确认所有 `user_survey.csv`、`Likert`、问卷模板、有效样本不足等表述已完全删除。
3. 检查 `3.3/3.4`，确认方法主线已明确写成 system-centric log analysis，并与 `qwen-plus` 独立 judge、结构化日志工件和回归证据保持一致。
4. 检查 `3.3/3.4`，确认 `drift_flag / drift_rate` 的角色、人工复核的角色与单标注者局限都已写清，不再形成黑盒。
5. 检查 `3.4`，确认 `Pragmatism` 帽子已被删除或明显弱化，改为以 `Design Science + Empirical Software Engineering` 为核心的策略表述。
6. 检查 `3.5`，确认“最近约 15 条事件”与 `Top-5` 已补入工程化设定依据。
7. 检查 `front-matter.md`、`images/README.md` 及图像目录，确认 Figure 3-1 已从目录、素材清单和文件系统中一并清除。
8. 检查 `00-abstract.md`、`05-implementation.md`、`07-results-evaluation.md` 与 `Response-Letter.md`，确认对探索性个案与 Figure 3-1 的残留引用已同步删除或改写。
9. 复查 `03-research-methodology.md` 与联动文件诊断，确认没有因删节与交叉引用调整引入新的格式或链接错误。
