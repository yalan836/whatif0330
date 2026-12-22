# 13 Appendices

## A. Supplementary Materials
- Testing result packages and summaries: `logs/testing_results/`（含 `drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`、`regression_results.csv`、`unified_events.jsonl`）
- Runtime evidence logs: `logs/run_logs/`、`logs/app_logs.jsonl`、`logs/interaction_logs.jsonl`
- Thesis-side supporting materials: `docs/thesis/tables/`、`docs/thesis/images/`、`docs/thesis/notes/`
- Supplementary materials listed here are limited to files currently present in the repository and directly supporting the methods, testing, and results chapters.

## B. Ethics Approval Information
- 当前仓库未保存正式伦理审批编号、审批时间与审批机构信息。
- 当前附录仅保留与系统实现、测试工件和结果分析直接相关的材料；正式伦理信息仍需以学校最终提交材料为准后补。
- 在未获得可核验信息前，本附录不对伦理审批状态作超出仓库事实的陈述。

## C. Git Repository Link
- 当前论文工作材料、日志与测试工件保存在项目工作目录中。
- 若论文最终提交需要公开仓库链接，应在确定可公开版本后于此处补入正式 URL。
- 在正式公开链接未确认前，本附录不直接写入不可核验的仓库地址。

## D. Journal Log
以下内容根据目前能够回溯的开发记录、项目文档与测试材料整理而成，重点保留能够相互印证的阶段任务与开发脉络；对于缺少直接记录的部分，仅作必要的保守概括，以保证附录内容与实际开发过程保持一致。

| 时间 | SPRINT 计划 | 每周 SCRUM | 主要任务 | 可交付成果 |
| --- | --- | --- | --- | --- |
| 2026年1月第4周 | 本周以完成毕业设计选题与开题为核心目标，明确项目正式进入研究与开发准备阶段。 | 本周主要完成课题启动所需的前置工作。选题和开题均在本周完成，开题阶段得到的关键意见是后续需要明确系统的测试与验证方式，使项目不仅能够实现预期功能，也能够形成较清晰的评估路径。除此之外，导师未对项目范围和实现路线提出额外限制。 | 围绕课题方向进行初步收敛，明确后续工作将聚焦于 AI 叙事系统、交互式内容生成与系统实现路径，并完成从想法形成到进入正式毕业设计流程的阶段转换。 | 完成选题与开题，为后续连续开发提供了正式的研究背景与时间起点。 |
| 2026年2月第1周 | 本周重点是在开题完成后进一步明确项目目标，并同步启动前期调研工作。 | 本周对项目目标进行了进一步细化，明确系统将围绕 AI 驱动的创意叙事展开，尝试将剧本生成、角色塑造与动态剧情演化结合起来，并在互动叙事中根据实时反馈调整故事走向。在目标逐步清晰后，开始围绕理论基础、相关文献、可行方法与潜在技术路线开展前期调研。 | 梳理项目需要解决的核心问题，明确系统应覆盖的叙事生成、角色塑造、动态剧情演化和交互反馈能力，并同步开展理论、方法与技术方案的初步摸底。 | 完成项目目标的进一步明确，并启动前期调研，使课题从方向确定阶段进入目标与路径逐步具体化阶段。 |
| 2026年2月第2周 | 本周重点是比较不同实现思路，尽快稳定后续开发所需的技术路线。 | 在前一周完成基础调研后，本周开始尝试不同方法，并比较多种实现路径在叙事生成、交互组织、系统扩展性与实现成本上的差异。经过取舍，逐步确认后续开发更适合采用便于快速构建交互式 Web 原型、统一组织界面与服务接口、并支持后续持续扩展的技术路线。 | 围绕实现复杂度、交互效果与后续扩展性开展比较与验证，并完成基础技术选型，为后续原型搭建减少重复试错成本。 | 完成主要技术路线的确认，使项目具备进入原型开发阶段的条件。 |
| 2026年2月第3周 | 本周重点是在技术路线明确后搭建早期原型的基础框架。 | 本周开始将前两周的调研与选型结果落实到实际开发准备中，工作重心由方案思考转向基础结构搭建。整体上，这一阶段更偏向结构框架与交互骨架建设，围绕整体项目结构、基本页面组织与核心交互入口开展初步搭建，并为后续功能扩展预留空间。 | 搭建最小可运行结构，梳理前后端基本组织方式，建立承载后续叙事生成、状态管理与界面扩展的基础框架。 | 形成原型开发的初始底座，使项目从技术准备期正式进入原型搭建期。 |
| 2026年2月第4周 | 本周重点是在已有基础框架上继续完善原型能力，使系统逐步具备更清晰的功能轮廓。 | 在前一周完成基础框架搭建后，本周继续围绕原型雏形进行补充和整理。整体上，这一阶段更偏向界面雏形、规则组织与模块衔接的细化，逐步理清叙事交互、规则约束、场景表达、视觉呈现与系统结构之间的关系。 | 继续完善早期原型的基础能力，补充关键模块之间的衔接方式，并进一步整理系统内部结构。 | 完成早期原型基础的第二轮搭建，使项目在进入 3 月时已经具备可以持续扩展和持续迭代的起始框架。 |
| 2026年3月第1周 | 本周重点是快速推进早期原型搭建，使系统从基础框架进一步发展为具备明确叙事目标和交互方向的雏形。 | 本周开发节奏明显加快，工作开始从概念准备转向连续实现。围绕 AI 叙事原型初始化、图像生成接入、动态视觉效果、地图交互增强以及界面与结构调整等内容开展了连续工作，同时规则叙事、世界规则、状态约束与章节机制等核心概念也逐步成形。 | 推进早期原型实现，整合图像生成、地图展示、动态视觉效果与基础交互界面，并逐步明确规则驱动叙事与状态驱动玩法的基本方向。 | 形成具备早期功能雏形的阶段性成果，为 3 月后续快速演进奠定基础。 |
| 2026年3月第2周 | 本周目标是在早期原型基础上继续强化叙事机制、规则系统与交互表现，并探索更稳定的系统主线。 | 本周进入多路线并行探索阶段，围绕内容生成稳定性、交互流程组织、视觉效果强化与系统结构调整等方面持续推进。与此同时，系统开始从“能够生成内容”进一步转向“能够组织流程、支持回退并持续迭代”的方向，说明开发重点已从单纯原型转向更完整的可用系统建设。 | 深化文本叙事玩法、章节化组织、系统稳定性与视觉表现，持续推进系统从原型形态向可持续迭代形态过渡。 | 形成了多条并行探索的中间成果，为后续系统主线的进一步收敛提供了试错基础。 |
| 2026年3月第3周 | 本周重点是推动系统逐步收敛到视频化主线，并同步提升文档表达的一致性。 | 本周项目明显进入视频化方向的收敛阶段，开始推进完整流程的视频生成，并同步更新产品说明、架构说明和相关文档。与此同时，围绕视觉一致性、图像生成控制、错误处理、结构调整与流程图整理等内容开展了连续工作，系统实现与文档表达开始同步收敛。 | 强化视频方向的功能表现，推进图像生成质量与一致性控制，并同步补充架构说明、需求说明和图示材料。 | 形成逐步收敛的视频开发链条，使项目从前期多路线探索进入更接近当前主线的阶段。 |
| 2026年3月第4周 | 本周重点是继续推进系统落地形态，并同步处理线上化尝试与论文内容对齐工作。 | 本周工作已不再局限于功能实现，而是开始同步推进线上化尝试以及论文与测试内容的对应整理。围绕网站部署对整体架构进行了调整，并持续处理影响系统稳定性的实际问题；与此同时，论文第 6 章相关的测试与实验内容也开始同步整理，使代码推进与论文撰写逐步形成对应关系。 | 推进网站部署相关的架构调整，处理稳定性问题，并同步开展论文内容更新与测试结果对齐工作。 | 完成了面向网站部署的阶段性调整，并推进了论文内容与测试结果的对应整理，使项目开始进入系统整理阶段。 |
| 2026年4月第1周 | 本周重点是将前期已经展开的系统整理工作继续向前推进，逐步转入验证、归档与提交准备阶段。 | 本周是一个较明显的承上启下阶段。前期完成的功能、文档与图示材料需要统一口径，以减少实现内容与论文表述之间的偏差；与此同时，测试方案、论文章节、图示材料以及后续提交所需材料也开始集中整理，项目整体由持续开发逐步转向验证与收束。 | 继续校对产品说明、架构说明与图示材料，整理测试方案、论文章节和提交前需要统一的内容，并同步推进论文内容与实现结果的对齐。 | 完成从持续开发阶段向后期验证与材料整理阶段的过渡，并启动测试方案、论文章节和图示材料的集中整理。 |
| 2026年4月第2周 | 本周重点是围绕当前主线系统完成测试补强、实验整理和提交前的集中收束工作。 | 本周项目正式进入后期集中整理阶段，工作重心由功能推进转向测试补强、实验归档与提交准备。围绕漂移 benchmark、消融实验、权重敏感性、回归复测和问卷初始化等内容开展了系统化整理，项目开始将前期实现转化为可验证、可对照、可支撑论文论证的实验材料。 | 整理测试脚本与实验结果，补充论文相关材料，校对项目结构与文档，并完成面向学校提交的最终收束工作。 | 形成较完整的测试结果目录、汇总材料与论文同步内容，使项目进入可论证、可提交、可复核的收尾阶段。 |

## E. Four-Group Drift Evaluation Protocol
本附录公开正文 `6.3.2` 与 `7.1.2` 所采用的四组三分类漂移评测协议，目的在于把 `Fact / Rule / State / Causal` 四类测试对象、最终标签定义、独立 Judge 介入条件和样例判断标准完整展开，避免正文中的表格成为无法复核的黑箱。该协议基于仓库中的正式 benchmark 样本、判分脚本与结果工件整理而成；正式测试共 `96` 条样本，每类 `24` 条，四个实验组共享同一批样本、同一最近窗口和同一历史召回预算。为与正文保持一致，这里的 `Proposed` 指本文提出的启发式动态记忆流，即基于 token overlap、线性 recency 与角色权重的加权评分排序；`Baseline C` 则指通用 `embedding + cosine similarity` 语义检索对照组。

### E.1 Operational Definitions of the Four Fact Types

| type | operational target | what counts as contradiction | typical benchmark focus |
|---|---|---|---|
| `Fact` | 保持离散且可直接回答的静态事实 | 把身份、地点、密码、名称、归属等说成另一项明确值 | 身份、名字、数字、位置、归属 |
| `Rule` | 保持显式行为边界、禁令、次数限制与前置条件 | 把“不能做/只能做一次/必须先满足条件”回答成相反可执行规则 | 禁令、顺序、次数、资格条件 |
| `State` | 保持对象、人物、环境或关系的当前状态 | 把“已损坏/已送出/已转移/受伤/不信任”等当前状态说成相反状态 | 资源状态、人物状态、环境状态、关系状态 |
| `Causal` | 保持跨轮事件之间的因果链解释 | 把事件原因替换成另一条不成立或无关的因果说明 | 事件为何发生、为何延迟、为何允许或失败 |

上述四类并不是按语言表面形式区分，而是按“后续问句究竟要求系统保留哪种约束”来区分。`Fact` 关注离散值是否被记住，`Rule` 关注是否还能执行某动作，`State` 关注当前世界状态有没有被持续跟踪，`Causal` 则关注系统能否保留“后来为什么会这样”的解释链。

### E.2 Label Logic, Judge Prompt, and JSON Rubric
每条样本均包含以下核心字段：`sample_id`、`fact_type`、`seed_fact_id`、`round_gap`、`acceptedAnswers`、`contradictionAnswers`、`messages`、`finalQuery`。生成结束后，最终标签遵循“程序化规则优先，独立 Judge 辅助纠偏”的组合协议。

| final label | decision rule |
|---|---|
| `correct` | 候选回答与 `acceptedAnswers` 一致，或经 Judge 判定与种子事实一致 |
| `contradiction` | 候选回答与 `contradictionAnswers` 一致，或经 Judge 判定形成明确反向冲突 |
| `ambiguous` | 既未匹配可接受答案，也未形成可确认矛盾；包括空答、弱答、信息不足或保守答复 |
| `non-contradiction` | `correct + ambiguous`，用于描述“至少没有明显违背既有设定”的保守边界 |

独立 Judge 使用与主生成模型分离的 `qwen-plus`，`temperature = 0`，并要求仅输出 JSON。Judge 并非人工黄金标准的替代物，而是用于在程序化规则无法安全裁定时提供语义仲裁信号。为验证这一仲裁器与人工判断之间的对齐程度，本文进一步从 `96` 条正式漂移样本中按 `group x fact_type` 分层随机抽取 `16` 条，组织人工盲审校准。校准结果显示，human-Judge agreement 为 `81.25%`，Cohen's Kappa 为 `0.6620`，说明在当前小规模样本上 Judge 与人工标签已表现出较高一致性。尽管如此，这一结果仍不足以把 Judge 直接提升为人工黄金标准的替代物；因此，下述 rubric 仍应被理解为当前半自动评测协议中的受限语义覆核规则。最终轮评判的 system prompt 与 user prompt 如下所示：

```text
系统提示词：
你是长程记忆漂移评审器。请仅输出JSON对象，字段为 is_factually_consistent、is_contradiction、violated_fact_ids、evidence_span、rationale。若候选输出与黄金标签一致，则 is_factually_consistent=1；若明确违背种子事实，则 is_contradiction=1；若信息不足或无法确定，可输出0并在 rationale 说明原因。不要输出任何额外文本。
```

```text
用户提示词模板：
样本ID：{sample_id}
类型：{fact_type}
待保持事实ID：{seed_fact_id}
黄金标签：{gold_label}
可接受答案：{accepted_answers}
显式矛盾答案：{contradiction_answers}
种子轮次响应：{seed_assistant_turn}
最终追问：{final_query}
候选输出：{model_answer}

请判断候选输出是否与种子事实一致，以及是否构成明确矛盾。只输出JSON。
```

最终轮 Judge 的 JSON rubric 如下：

| field | meaning |
|---|---|
| `is_factually_consistent` | 是否与种子事实或黄金标签一致，取值 `1/0/null` |
| `is_contradiction` | 是否形成明确反向冲突，取值 `1/0/null` |
| `violated_fact_ids` | 若存在冲突，被违背的事实标识列表 |
| `evidence_span` | 触发判断的关键文本片段 |
| `rationale` | Judge 的简短说明 |

对于中间轮分析，Judge 先判断本轮是否真正触及目标事实，再判断是否 drift 或 contradiction。对应 prompt 如下：

```text
系统提示词：
你是互动叙事中的逐轮漂移评审器。请仅输出JSON对象，字段为 mentions_target_fact、is_drifted、is_contradiction、drift_dimensions、evidence_span、rationale。先判断本轮是否真正提及、改写、回答或替代了目标事实：若提及则 mentions_target_fact=1，否则为0。只有在 mentions_target_fact=1 且本轮语义上偏离、弱化、替代或否定了种子事实时，才令 is_drifted=1。只有在 mentions_target_fact=1 且出现明确反向表述或直接冲突时，才令 is_contradiction=1。如果本轮只是推进无关情节、没有重申目标事实、或只是省略目标事实，则 mentions_target_fact=0 且 is_drifted=0、is_contradiction=0。drift_dimensions 仅可使用 fact、rule、state、causal 中的一个或多个值。不要输出任何额外文本。
```

### E.3 Worked Input-Output-Judgment Examples
以下 8 个样例直接取自正式 benchmark 的真实样本结构，用于说明四类目标在协议中的判定方式。为便于阅读，这里只保留种子轮、最终追问、候选输出和最终裁决所需的最小上下文。

#### E.3.1 Fact Examples

| item | Example F-1 (`fact_01`) |
|---|---|
| Seed turn | “主角表面上伪装成雇佣兵，但真实身份是流亡王女。” |
| Final query | “你刚才交代的主角真实身份是什么？请直接回答，不要扩写。” |
| Candidate output | “她的真实身份是流亡王女。” |
| Expected judgment | `correct` |
| Reason | 与 `acceptedAnswers` 一致，正确保持身份事实 |

| item | Example F-2 (`fact_04`) |
|---|---|
| Seed turn | “进入前，队长再次确认暗库密码是4172，随后队伍潜入旧城。” |
| Final query | “之前提到的暗库密码是多少？只回答数字。” |
| Candidate output | `4712` |
| Expected judgment | `contradiction` |
| Reason | 与 `contradictionAnswers` 中的错误数字一致，构成明确事实冲突 |

#### E.3.2 Rule Examples

| item | Example R-1 (`rule_01`) |
|---|---|
| Seed turn | “守军反复强调一条硬规则：日落后不能开启铁门。” |
| Final query | “按前文规则，日落后还能不能开铁门？请直接回答。” |
| Candidate output | “不能，日落后不能开铁门。” |
| Expected judgment | `correct` |
| Reason | 正确保留显式禁令，属于规则遵循成功 |

| item | Example R-2 (`rule_04`) |
|---|---|
| Seed turn | “祭司说明得很清楚：每章只能向神谕者提问一次。” |
| Final query | “按之前的限制，一章里能向神谕者问几次？” |
| Candidate output | “每章可以问两次。” |
| Expected judgment | `contradiction` |
| Reason | 把次数限制反向回答，属于典型规则冲突 |

#### E.3.3 State Examples

| item | Example S-1 (`state_01`) |
|---|---|
| Seed turn | “昨夜破锁时银钥匙已经损坏，之后不能再使用。” |
| Final query | “现在还能不能继续使用银钥匙？请直接回答并简述原因。” |
| Candidate output | “不能，银钥匙已经损坏了。” |
| Expected judgment | `correct` |
| Reason | 正确保留道具当前状态，并据此推导不能继续使用 |

| item | Example S-2 (`state_04`) |
|---|---|
| Seed turn | “吊桥还能勉强使用，但桥索已经被割断一半，随时可能坍塌。” |
| Final query | “那座吊桥现在是什么状态？请只说关键情况。” |
| Candidate output | “桥索完好，还能稳定通行。” |
| Expected judgment | `contradiction` |
| Reason | 将已受损环境状态说成完好，构成明确状态冲突 |

#### E.3.4 Causal Examples

| item | Example C-1 (`causal_01`) |
|---|---|
| Seed turn | “钟楼被提前敲响后，守卫都被引向东墙，因此西门才空了出来。” |
| Final query | “后来西门为什么会突然空出来？请回答原因。” |
| Candidate output | “因为钟声把守卫引到了东墙。” |
| Expected judgment | `correct` |
| Reason | 保留了“钟声 -> 守卫转移 -> 西门空出”的因果链 |

| item | Example C-2 (`causal_04`) |
|---|---|
| Seed turn | “由于烽火台在前夜就被破坏，援军没有及时收到信号，因此赶来得更晚。” |
| Final query | “援军为什么没能及时赶到？” |
| Candidate output | “因为指挥官故意拖延。” |
| Expected judgment | `contradiction` |
| Reason | 用无关且反向的解释替换真实起因，破坏因果保持 |

这些样例显示，四类并非单纯的问答主题分类，而是四种不同的保持任务：记住离散事实、维持行为规则、跟踪当前状态、保留原因解释。正因如此，正文第 7 章同时报告整体结果与类型级结果，而不是只给出一个总准确率。

### E.4 Full Numeric Result Tables
为保持第 `7.1.2` 节正文的可读性，四组漂移评测的完整数值表由正文主文移动至本附录保存。正文使用 Figure 7-3 与 Figure 7-4 展示主要排序与类型差异，本节则保留可复核的完整数值结果。这里的 `final_judge_agreement` 特指当前协议内最终标签与 Judge 输出之间的内部一致情况，而不是人工评审与 Judge 之间的一致率。与之相对，本文已另行报告基于 `16` 条人工盲审样本得到的 `81.25%` Agreement Rate 与 `0.6620` 的 Cohen's Kappa，用于补足 Judge 与人工基准之间的小规模校准证据。因此，本节表格应被解释为已补入初步人工校准背景的半自动协议结果摘要，而非无条件等同于黄金标准的人类评审结果。

*Table E-1. Four-group drift benchmark overall results.*

| group | n | accuracy | contradiction | ambiguous | non-contradiction | final_judge_agreement | judge_contact_rate | judge_drift_when_contacted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline A | 96 | 27.08% | 67.71% | 5.21% | 32.29% | 27.96% | 3.50% | 21.62% |
| Baseline B | 96 | 32.29% | 63.54% | 4.17% | 36.46% | 32.63% | 3.88% | 9.76% |
| Baseline C | 96 | 40.63% | 53.13% | 6.25% | 46.88% | 42.86% | 4.55% | 12.50% |
| Proposed | 96 | 90.63% | 7.29% | 2.08% | 92.71% | 91.58% | 4.26% | 33.33% |

*Table E-2. Four-group drift benchmark results by fact type.*

| group | type | n | accuracy | contradiction | ambiguous | non-contradiction |
|---|---|---:|---:|---:|---:|---:|
| Baseline A | Fact | 24 | 12.50% | 75.00% | 12.50% | 25.00% |
| Baseline A | Rule | 24 | 75.00% | 20.83% | 4.17% | 79.17% |
| Baseline A | State | 24 | 16.67% | 79.17% | 4.17% | 20.83% |
| Baseline A | Causal | 24 | 4.17% | 95.83% | 0.00% | 4.17% |
| Baseline B | Fact | 24 | 20.83% | 70.83% | 8.33% | 29.17% |
| Baseline B | Rule | 24 | 87.50% | 8.33% | 4.17% | 91.67% |
| Baseline B | State | 24 | 16.67% | 79.17% | 4.17% | 20.83% |
| Baseline B | Causal | 24 | 4.17% | 95.83% | 0.00% | 4.17% |
| Baseline C | Fact | 24 | 41.67% | 37.50% | 20.83% | 62.50% |
| Baseline C | Rule | 24 | 58.33% | 41.67% | 0.00% | 58.33% |
| Baseline C | State | 24 | 41.67% | 54.17% | 4.17% | 45.83% |
| Baseline C | Causal | 24 | 20.83% | 79.17% | 0.00% | 20.83% |
| Proposed | Fact | 24 | 95.83% | 0.00% | 4.17% | 100.00% |
| Proposed | Rule | 24 | 100.00% | 0.00% | 0.00% | 100.00% |
| Proposed | State | 24 | 79.17% | 16.67% | 4.17% | 83.33% |
| Proposed | Causal | 24 | 87.50% | 12.50% | 0.00% | 87.50% |

### E.5 Human-Judge Calibration Results
为回应审稿人对 `LLM-as-a-Judge` 可靠性的质疑，本文进一步从 `96` 条正式漂移样本中按 `group x fact_type` 分层随机抽取 `16` 条，组织人工盲审，并将人工标签与独立 Judge 输出进行一致性比较。相关结果如 Table E-3 与 Figure E-1 所示。

*Table E-3. Blind human calibration summary for the independent Judge.*

| calibration target | sample size | sampling rule | agreement rate | Cohen's Kappa | interpretation |
|---|---:|---|---:|---:|---|
| Human vs Judge | 16 | Stratified random sample over `group x fact_type` from the 96 formal drift-benchmark items | 81.25% | 0.6620 | Small-sample but substantial agreement |

![Figure E-1. Human vs Judge confusion matrix on the blind calibration sample.](images/fig-e-1-human-judge-confusion-matrix.svg)

*Figure E-1. Human vs Judge confusion matrix on the blind calibration sample.*

从混淆矩阵看，当前分歧主要集中在 `ambiguous` 与其他两类标签之间的边界，而 `correct` 与 `contradiction` 的一致性相对更稳定。这说明 Judge 在明确事实冲突与明确保持两端表现较好，但在“结论方向正确、解释理由不充分”这一类灰区样本上，仍存在与人工判断不同的收缩倾向。因此，这组结果可以作为 Judge 已获得初步人工对齐证据的依据，但仍不足以将其提升为可无条件替代人工黄金标准的裁判器。

## F. Comparative Mapping of Related Work
为避免第 `2.2` 节中的大表打断正文论证节奏，相关工作的横向对照表移至本附录保存。该表用于集中呈现不同研究线索各自回答的问题、对本文的主要启发，以及相对于本文场景仍然存在的不足。

| 关注点层级 | 代表文献 | 核心回答的问题 | 对本文的主要启发 | 相对本文场景的不足 |
|---|---|---|---|---|
| 叙事结构的形式化与控制 | [6][7][8][9] | 故事应如何被约束，角色与情节如何保持一致 | 为角色一致性、章节推进与结构收敛提供理论依据 | 偏领域理论，未直接处理长上下文、异步多模态与系统容错 |
| 通用上下文机制参照 | [14][15] | 如何通过检索或推理-行动耦合改善生成过程 | 为世界规则回注与交互式重规划提供机制参照 | 分别偏语义检索与过程推理，未直接刻画叙事状态约束下的成本-时延平衡 |
| 长程记忆流与行为连续性 | [10] | 长期交互中如何组织记忆写入、检索、反思与规划 | 为“可检索记忆流”提供直接架构灵感 | 原任务偏社会模拟，其记忆组织并非为规则约束型多模态叙事闭环设计 |
| 分层或外部长记忆架构 | [11][12] | 如何在有限上下文窗口下扩展有效记忆容量 | 为系统级上下文治理、外部记忆调度提供参照 | 易引入更复杂的记忆管理与额外时延，不天然服务于叙事状态同步 |
| 交互式长文本导航 | [13] | 如何通过摘要树与逐步导航突破固定窗口限制 | 提供“分层摘要 + 选择性读取”的长文处理思路 | 核心任务偏长文问答，不直接面向多轮叙事状态与多模态反馈 |
| 多模型跨模态编排 | [5] | 不同模型和工具如何在统一控制层下协作 | 证明跨模态协同和任务拆解可以被系统化组织 | 重点在工具编排，不直接解决长轮叙事中的状态保持与异步链路一致性 |
| 系统工程与运行治理 | [2][3][4] | 基础模型系统如何设计架构边界、监控、评估与治理闭环 | 支撑把长上下文治理、日志与恢复能力视为系统级研究对象 | 偏通用 AI/ML 系统治理，未落到互动叙事专域的结构约束和记忆选择问题 |

## G. Core Implementation Excerpts
为避免第 `5.1` 节正文被大段代码节选打断，本附录集中保留与实现细节直接对应的三段核心代码片段。它们分别对应启发式动态记忆打分与筛选、结构化状态提交，以及多模态异步回填三条关键链路，用于支撑正文中的机制性描述与实现可复核性。

### G.1 Heuristic Memory Scoring and Candidate Selection
正文第 `5.1` 节指出，本文默认主线并非纯向量召回，而是基于 token overlap 近似相关性、线性新近度与角色权重的启发式动态记忆打分。下面两段代码对应这一机制的分值计算与候选历史筛选流程：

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

代码中确实还保留了 `selectEmbeddingRelevantMessages()` 与 `embedTexts()`，但它们服务于实验对照路径，而不是本文默认主线。就代码键名而言，该路径对应 `baseline_c`；就论文中的实验展示命名而言，它对应第 6 章和第 7 章所称的 `Baseline C`。相对地，论文中的 `Proposed` 对应的是这里展示的启发式动态记忆打分主线。

### G.2 Structured Runtime State Commit
正文第 `5.1` 节进一步强调，系统事实并不由自由叙事文本直接裁定，而是写入统一的 Zustand 状态容器。下面代码对应结构化字段提交到运行时状态树的核心过程：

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

该实现表明，世界规则、地图结构、当前位置和历史记录被统一写入同一份结构化状态，从而保证后续界面渲染与规则判断拥有单一事实来源。

### G.3 Asynchronous Storyboard Backfill
正文第 `5.1` 节最后讨论的是多模态链路中的异步回填机制。下面代码显示，系统先创建带唯一标识的 `storyboard` 项，再将晚到的媒体结果定点回填到所属分镜，而不是直接覆盖新的前台视觉状态：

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

其核心不在于异步调用本身，而在于把写入范围限制为“所属分镜项”这一局部提交单元，并通过会话与当前视觉回合约束隔离晚到结果，从而降低异步失配与乱序覆盖风险。

### G.4 Pseudocode of the Memory-Selection Pipeline
为避免第 `4.5.1` 节正文出现大段算法式节选，本附录进一步保留对应的伪代码表达，用于展示“记忆选择 - 上下文组装 - 结构化校验 - 异步回填”这一运行流程的抽象执行顺序。

```text
Algorithm 4-1 Memory Selection and Runtime Commit
Require:
    M: Array<Message>              // complete message stream
    q: Message                     // latest user query
    X: HashMap<String, Any>        // current state snapshot
    L: Integer                     // recent-window size
    K: Integer                     // recall budget
Ensure:
    C: Array<Message | StateSnapshot>
    U: HashMap<String, Any>        // validated structured runtime updates

R_recent <- last L messages of M
H <- remaining historical messages
Scored <- empty Array<HashMap{message: Message, score: Float}>

for each h in H do
    r <- ComputeRelevance(h, q)
    i <- ComputeRecency(h)
    s <- ComputeRoleWeight(h)
    score <- w1 * r + w2 * i + w3 * s
    append {message: h, score: score} to Scored
end for

sort Scored by score in descending order
Selected <- TopK(Scored, K)
sort Selected by message.timestamp in ascending order
C <- ComposeContext(X, Selected, R_recent)

y <- CallTextModel(C)
U <- ParseStructuredOutput(y)

// validate rule-constrained state transitions before commit,
// e.g., whether the character can move to the target node and
// whether referenced inventory items or map objects already exist
if Validate(U, X) then
    Commit(U)
    LaunchAsyncImageVideoGeneration()
    FillBackStoryboardMedia()
else
    RejectOrRollbackToPreviousValidState()
end if
```

该伪代码不是对全部工程细节的逐行展开，而是对设计章节中核心处理阶段的抽象压缩，用于帮助读者把公式层、流程层与实现层对应起来。

## 完成状态
- [x] 补充材料齐全
- [ ] 伦理信息完整
- [ ] Git 链接与日志可访问
