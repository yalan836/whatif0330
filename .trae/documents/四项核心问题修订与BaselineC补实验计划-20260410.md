# 四项核心问题修订与 Baseline C 补实验计划

## Summary

本轮计划面向审稿意见中四个“必须解决的核心问题”，目标不是局部润色，而是将稿件从“工程化复现与迁移报告”重构为“在互动叙事场景中提出新问题、给出新发现并以更严谨实验支撑的研究论文”。目前已经完成只读排查，并锁定三项关键决策：第一，`核心问题1` 采用强化路线，把“线性启发式难以捕捉非线性剧情锚点”提升为摘要、引言、讨论和结论共同承载的核心研究发现；第二，`核心问题2` 采用强路线，补做 `Baseline C`（Embedding-based Retrieval），并将其纳入真实实现、重跑实验、结果回写与 Response Letter；第三，`核心问题4` 采用保留但深度整合路线，不删除 `3.2.2/Figure 3-1`，而是要求其与 `5.3` 的工程问题簇及第 7 章回归结果形成三角互证。

当前阻塞前提也已明确：当前工作区缺少论文正文目录，用户选择“先暂停，等切到论文目录后再继续”。因此，本计划将把“已确认决策、目标文件、执行顺序、证据要求、验证标准”写全，待用户切换到论文目录后即可直接执行，而不再额外重新规划。

## Current State Analysis

### 1. 当前仓库中可直接确认的事实

- 当前工作区 `D:\Desktop\FINAL\ProjectCode\What_if_01\What-if_Video0317` 仅包含项目代码、测试脚本、测试结果和历史计划文档，不包含实际论文正文目录；`LS` 与 `Glob` 均未找到 `docs/thesis` 实体文件。
- 现有计划文档反复引用的论文路径模式为 `docs/thesis/*.md`，包括但不限于：
  - `docs/thesis/00-abstract.md`
  - `docs/thesis/03-research-methodology.md`
  - `docs/thesis/07-results-evaluation.md`
  - `docs/thesis/08-discussion-reflection.md`
  - `docs/thesis/09-conclusion.md`
  - `docs/thesis/front-matter.md`
  - `docs/thesis/images/README.md`
- 因论文源文件当前不在本工作区，本计划不能对这些文件的现状做最终逐段判读；执行前必须先在新目录中重新核对文件是否存在、章节编号是否未漂移、以及标题是否与历史计划一致。

### 2. 与四个核心问题直接相关的现有证据

- `logs/testing_results/summary_notes.md` 已确认：
  - `Baseline A/B/Proposed` 当前消融数据中三组 `drift_rate` 均为 `0.00%`；
  - `Proposed vs Baseline B` 在成本上更慢，语义评分仅略高；
  - 独立 `LLM-as-a-Judge` 已是 `qwen-plus`，可作为语义层补充证据。
- `logs/testing_results/ablation_results.csv` 已确认当前最新长轮结果为 `40` 轮，且：
  - `Baseline A`、`Baseline B`、`Proposed` 三组样本均 `n=30`；
  - 三组 `drift_flag` 全部为 `0`；
  - `Baseline A` 的 `input_tokens` 显著高于 `Baseline B/Proposed`；
  - `Baseline B` 比 `Proposed` 更快，但 `Proposed` 在 `coherence/persona retention` 上略高。
- 全仓库搜索未发现现成的 `embedding/vector/cosine` 检索实现，也未发现已有 `Baseline C` 实验结果；因此 `Baseline C` 必须按“新增实现 + 新增实验 + 新增结果解读”来规划，不能假设仓库里已有半成品。
- 历史计划文档已显示：此前论文里已经存在关于“线性启发式可能不足以建模叙事非线性锚点”的反思表述，但该表述被放在 `8.4` 之类后置章节，没有上升为摘要、引言和结论中的主论点。

### 3. 当前已确认的用户决策

- 论文源文件不在当前工作区；用户将在后续切换到论文目录后再进入执行。
- `核心问题2` 采用“选项一”，即补做 `Baseline C: Embedding-based Retrieval`，并按真实实现与真实重跑来规划。
- `核心问题4` 采用“深度整合”路线，即保留 `3.2.2` 与 `Figure 3-1`，但必须通过与工程问题簇和回归结果的三角互证来赋予其方法价值。
- `Response Letter` 采用“中英双语要点”交付口径，即计划中同时覆盖中文修改说明和英文逐条回应骨架。

## Proposed Changes

### 1. 先决步骤：切换到论文目录并完成二次核验

执行恢复后，首先在新的论文工作区中核验以下内容：

- 是否存在 `docs/thesis` 或等价正文目录；
- 目标文件是否与历史计划一致，包括 `00-abstract.md`、`03-research-methodology.md`、`07-results-evaluation.md`、`08-discussion-reflection.md`、`09-conclusion.md`、`front-matter.md`、`images/README.md`；
- 是否存在 `1.5`、`3.2.2`、`5.3`、`7.1.2`、`8.4` 等当前计划依赖的锚点编号；
- 是否已有 `Response Letter`、`rebuttal`、`cover letter` 等单独文件；若无，则执行时新建。

若文件名或编号与当前计划不完全一致，执行时允许以“语义等价章节”替换，但不得改变本计划中已经锁定的修改目标和论证方向。

### 2. 围绕核心问题1重构论文主论点

#### 2.1 修改目标

将“跨域迁移 + 工程化重构”从主贡献位置后撤，把“在规则约束型互动叙事场景中识别出线性记忆重要性建模的结构性不足”提升为论文核心发现之一。

#### 2.2 目标文件

- `docs/thesis/00-abstract.md`
- `docs/thesis/01-introduction.md` 或引言所在文件
- `docs/thesis/08-discussion-reflection.md`
- `docs/thesis/09-conclusion.md`
- `Response Letter` 文件

#### 2.3 修改方式

- 在摘要中明确写出研究发现，不再只写“我们实现了什么”，而要写“我们通过系统评估发现了什么限制和新问题”。
- 在引言 `1.5` 贡献部分重写贡献表述，使贡献至少分为三层：
  - 系统层：完成面向互动叙事场景的系统构建与迁移；
  - 实证层：通过对照与长轮评估识别不同记忆治理策略的成本、时延与语义表现差异；
  - 认识层：发现直接移植的线性启发式重要性建模不足以稳定捕捉跨回合因果约束强的“剧情锚点”，提示叙事型 AI 需要 `structure-aware` 的记忆重要性建模。
- 在讨论章把这一定义为“从工程迁移中抽象出的领域新知识”，并说明其为何是互动叙事场景特有挑战：
  - 剧情中的少量事件并不一定在词面上最相关；
  - 某些早期选择具有延迟触发的强因果约束；
  - 线性加权容易低估跨章节、跨回合的结构性叙事锚点。
- 在结论中将该发现写成未来研究路线，而不是附带反思。
- 在 `Response Letter` 中把这一点作为对“原创性不足”批评的正面回应，明确说明本轮修订将论文定位从“做了一个系统”转为“通过构建和评估该系统识别出互动叙事记忆建模的新问题”。

#### 2.4 需要特别避免的写法

- 不再把“工程化重构”单独包装为学术创新本身；
- 不得把“非线性锚点”写成已经被正式建模或验证完成的新算法，只能写成基于本轮系统评估得出的研究发现与后续方向；
- 不得虚构 embedding、图结构、事件图谱等尚未实现的结构感知方案效果。

### 3. 围绕核心问题2补做 Baseline C 并重构 RQ2

#### 3.1 修改目标

补充 `Baseline C: Embedding-based Retrieval`，使 RQ2 从当前“不公平地拿 Proposed 对比可能劣化的 Baseline B”转为“轻量可解释启发式方案与通用向量检索方案之间的性能-成本-语义权衡比较”。

#### 3.2 代码与实验侧执行范围

- 在论文目录切换后，回到项目代码目录核验并实现：
  - `app/api/ai/text/route.ts` 中记忆检索分支的可扩展入口；
  - `scripts/testing/runAblation.ts` 与相关脚本中新增 `Baseline C` 运行模式；
  - 必要时扩充 `logs/testing_results` 输出结构，使其可区分 `Baseline C`；
  - 若项目内无 embedding 能力，则新增最小可行的 embedding 调用与相似度排序实现。
- `Baseline C` 的最小设计约束：
  - 与 `Baseline B/Proposed` 共用相同候选记忆池与 `top-k` 截断规模；
  - 差异只落在“排序/召回策略”，避免混入额外变量；
  - 记录时延、token、成功率、judge 评分和必要的检索成本信息；
  - 保持与现有 `qwen-plus` judge 链路兼容。

#### 3.3 论文侧回写范围

- `docs/thesis/03-research-methodology.md`
  - 更新实验设计，新增 `Baseline C` 定义、变量控制方式、与 RQ2 的对应关系。
- `docs/thesis/06-testing.md` 或等价实验章
  - 更新实验协议、样本量、评价指标和执行流程，确保 `Baseline C` 的实现与采集过程被清楚描述。
- `docs/thesis/07-results-evaluation.md`
  - 重写 RQ2 结果表格、统计比较与正文解释；
  - 不再只写 `A/B/Proposed`，而是重组为 `A/B/C/Proposed`；
  - 把“Proposed 是否优于 B”从主问题改为次级观察，把“Proposed 相比 C 在可解释性、时延、语义保持方面的权衡”写成主结论。
- `docs/thesis/08-discussion-reflection.md`
  - 讨论为何通用向量检索在互动叙事中可能更好保持远距语义关联，但未必最能捕捉规则性、状态性或结构性锚点；
  - 讨论轻量启发式为何仍有工程价值，例如更低复杂度、更可解释、更易审计。
- `docs/thesis/09-conclusion.md`
  - 以“权衡”而非“全面领先”收束 RQ2。
- `Response Letter`
  - 单独用一节说明补加 `Baseline C` 的动机、实现方式、控制变量和由此带来的结论变化。

#### 3.4 统计与解释要求

- 若 `Baseline C` 完成真实重跑，正文必须以真实结果作答，不预设 Proposed 一定优于 C。
- 若 `Baseline C` 显示更好语义保持但更高成本，应明确写成 trade-off，而非绕写为 Proposed 优势。
- 若 `Baseline C` 在某些指标全面更优，则必须诚实下调 Proposed 的主张，把贡献收束为“场景洞察与可解释实现”，而不是继续强推方法优越性。

### 4. 围绕核心问题3重写 drift_rate 的解释边界

#### 4.1 修改目标

把 `drift_rate=0` 从“未发生漂移”的正面结论，改写为“当前代理指标未有效测量出深层叙事漂移”的审慎结论，并将其与“非线性锚点”反思联动起来。

#### 4.2 目标文件

- `docs/thesis/07-results-evaluation.md`
- `docs/thesis/08-discussion-reflection.md`
- `docs/thesis/09-conclusion.md`（如结论中已有相关概括）
- `Response Letter`

#### 4.3 修改方式

- 在 `7.1.2` 或对应 RQ2/RQ3 结果段中加入明确自我批评：
  - 当前 `drift_rate` 基于启发式异常词信号或等价代理；
  - 该指标未对深层叙事逻辑断裂保持足够敏感；
  - 因此三组均为 `0.00%` 不能推出“漂移不存在”。
- 用现有 `judge` 分数作反证支撑审慎解释：
  - 若角色保持度并非满分，例如 `3.97/5`，则说明即使 `drift_rate=0`，仍可能存在更细粒度的连贯性损失；
  - 正文应写成“测量工具的敏感度不足”，而非“系统已无漂移问题”。
- 在讨论/局限性中将其与核心问题1合并：
  - 线性评分抓不住非线性剧情锚点；
  - 启发式 `drift_rate` 同样抓不住深层叙事断裂；
  - 两者共同说明当前研究在“结构感知”层面仍存在方法边界。
- 在结论中避免再出现“证明了动态记忆流缓解漂移”的强表述，改写为“当前证据主要支持成本控制和部分语义保持，但对深层漂移的测量仍需更敏感工具”。

### 5. 围绕核心问题4深度整合 `3.2.2` 与 Figure 3-1

#### 5.1 修改目标

保留探索性个案研究，但把其从孤立装饰性内容重构为“边界行为来源”，用来解释后续工程问题簇与回归测试中的脆弱点，从而形成三角互证。

#### 5.2 目标文件

- `docs/thesis/03-research-methodology.md`
- `docs/thesis/05-implementation.md` 或包含 `5.3` 的文件
- `docs/thesis/07-results-evaluation.md`
- `docs/thesis/images/README.md`
- `docs/thesis/front-matter.md`
- `Response Letter`

#### 5.3 修改方式

- 在 `3.2.2` 中重新定义个案研究的角色：
  - 不承担统计推断；
  - 只承担“发现边界输入模式与潜在故障触发器”的探索性价值。
- 对 6 个样本逐一检查是否存在下列可与后文互证的边界行为：
  - 逻辑悖论型输入；
  - 规则冲突型输入；
  - 路径跳跃、上下文切换或异构信息混杂输入；
  - 高停留时间或高犹豫度对应的规则理解负荷。
- 在 `5.3` 中建立映射段落，把个案现象与工程问题簇对应起来，例如：
  - 用户3的逻辑悖论输入是否更接近某类状态仲裁或解析容错问题；
  - 用户4的规则冲突型行为是否与规则冲突处理、提示词约束失败或回归问题中的某一类相呼应；
  - 若证据不足，则只保留“可能关联，作为边界观察输入”的保守写法。
- 在第 7 章回归结果中增加一小段，说明哪些回归失败类型与前述探索性个案中的边界行为相呼应，从而证明个案研究虽非统计证据，但为鲁棒性测试场景设计提供了启发来源。
- `Figure 3-1` 若保留，则图注和正文功能必须改写为：
  - 展示探索性个案在决策停留与行为模式上的差异；
  - 服务于边界场景识别，而非群体统计比较。

#### 5.4 删除兜底条件

如果执行时在论文正文中无法建立至少两条清晰、可证实、非牵强的三角互证链路，则放弃保留路线，改为删除 `3.2.2` 与 `Figure 3-1`，并同步清理目录、图表清单与正文引用。该兜底条件已预先写入计划，避免执行时因证据不足而强行拼接。

### 6. Response Letter 的中英双语结构

#### 6.1 中文修改说明要点

- 对核心问题1：说明已将“非线性剧情锚点”提升为摘要、引言、讨论、结论中的核心研究发现。
- 对核心问题2：说明已补充 `Baseline C`、重跑实验并重写 RQ2 的权衡结论。
- 对核心问题3：说明已收紧 `drift_rate` 的解释边界，并承认当前测量工具的构造有效性不足。
- 对核心问题4：说明已将探索性个案与工程问题簇、回归场景建立三角互证；若证据不足则说明已删除相应部分。

#### 6.2 英文 Response Letter 骨架

- `Comment 1: Originality and contribution`
  - Thank the reviewer.
  - Acknowledge that the previous draft over-emphasized engineering migration.
  - State that the revised manuscript reframes the central contribution as an empirical finding about the inadequacy of linear memory salience heuristics in rule-constrained interactive narratives.
- `Comment 2: Experimental design / Baseline B`
  - Acknowledge the limitation of the previous comparison.
  - Explain the addition of `Baseline C` and summarize the revised trade-off-oriented interpretation.
- `Comment 3: Validity of drift_rate`
  - Admit that `drift_rate=0` was previously over-interpreted.
  - Clarify that the revised manuscript now treats drift detection as an insensitive proxy rather than proof of no drift.
- `Comment 4: Exploratory case study`
  - Explain how the case observations are now triangulated with engineering issue clusters and regression scenarios;
  - Or, if deleted during execution, explain that the section was removed to improve methodological focus.

### 7. 预期执行顺序

恢复执行后按以下顺序推进：

1. 切换到论文目录并核验文件存在与章节编号。
2. 阅读目标章节与 `Response Letter` 当前内容，建立逐文件差异清单。
3. 回到项目代码目录，设计并实现 `Baseline C`。
4. 重跑消融实验并回写真实结果。
5. 先修第 7、8、9 章，使 RQ2、drift_rate 和核心发现的解释边界稳定。
6. 再修摘要与引言，使前文论点与后文证据一致。
7. 最后处理 `3.2.2`、`5.3` 与图表/目录联动，使探索性个案与后文互证闭环。
8. 产出中英双语 `Response Letter`，逐条对应四个核心问题。

## Assumptions & Decisions

- 当前计划建立在用户后续会切换到实际论文目录这一前提上；在切换前，不对具体正文措辞做最终判断。
- 论文主线已经确定采用“发现导向”而非“实现导向”的重定位。
- `Baseline C` 不是概念性建议，而是后续执行中的真实实现与真实重跑项。
- `3.2.2/Figure 3-1` 的默认路径是“保留并整合”，但只有在存在可验证互证链路时才保留；否则改删。
- `Response Letter` 将与论文正文同步规划，且采用中英双语要点，不把回应信留到最后临时补写。
- 任何新增论断都必须以真实实验、真实日志、真实章节内容为依据；不得编造结构感知模型、用户访谈结果或不存在的漂移测量能力。

## Verification Steps

1. 在论文目录恢复执行后，先验证目标文件全部存在，且章节编号与本计划锚点基本一致。
2. 完成 `Baseline C` 后，检查代码与实验脚本是否能输出独立可复现实验结果，并确认结果文件中存在 `Baseline C` 分组。
3. 检查摘要、引言、讨论、结论，确认“非线性剧情锚点 / structure-aware memory importance”已成为贯穿主线，而不是只留在反思段。
4. 检查第 7 章和第 8 章，确认不再把 `drift_rate=0` 解释成“无漂移”，而是明确承认测量敏感度不足。
5. 检查 RQ2 相关表格和正文，确认结论围绕 `A/B/C/Proposed` 的权衡展开，而非继续用模糊措辞暗示 Proposed 对 B 的稳定优势。
6. 检查 `3.2.2`、`5.3`、第 7 章与 `Figure 3-1`，确认至少形成两条清晰三角互证链路；若达不到，则执行删除兜底方案。
7. 检查 `Response Letter`，确认四个核心问题均有单独回应，且英文版准确反映正文中的真实修改。
