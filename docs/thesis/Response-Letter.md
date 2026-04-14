# Response Letter

## 中文修改说明

### 核心问题1：原创性贡献的论述
感谢审稿人指出稿件此前过度强调“工程化重构”和“跨域迁移”，而未充分提炼出迁移过程中产生的新知识。根据该意见，本轮修订已将原本埋在讨论章反思段中的关键洞察上升为独立的理论启示，并同步改写摘要、引言贡献段、讨论和结论。

本轮修订后，论文不再把贡献主要表述为“我们做了一个系统”，也不再把某一种检索路径直接包装为全局最优方案，而是明确表述为：通过系统性对照评估，我们发现，规则约束型互动叙事中的长期记忆治理，关键不在于抽象的“重要性”概念，而在于系统能否稳定召回对后续事实、规则、状态与因果判断真正具有约束力的历史证据。这一发现进一步引出一个更具研究意义的问题，即叙事型 AI 的记忆建模需要从单一线性重要性加权，转向面向结构化约束证据的更高阶表示；同时，在近无限上下文与更复杂交互环境条件下，研究重心还将继续转向精确注意力路由与多智能体一致性验证。相应修改已体现在 `00-abstract.md`、`01-introduction.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题2：实验设计中 Baseline B 的逻辑漏洞
感谢审稿人指出原始 RQ2 设计中过于依赖 Baseline B，导致原有结论缺少足够强的 contemporary reference point。根据该意见，本轮修订保留四组对照，并将全文统一到新的四组三分类漂移评测主线上，据此重写了论文中对组间关系的解释。

在实现上，本轮修订保留了四组对照，并在统一最近窗口与固定历史召回上限（当前设为 Top-5）下补齐四组三分类漂移评测。新的主结果显示：如果把评测目标严格限定为事实、规则、状态与因果约束保持，则通用向量检索方案表现最好，而当前轻量启发式重要性排序方案虽优于更弱基线，但仍未稳定覆盖关键结构化约束。基于这一变化，修订稿不再沿用任何旧实验口径，而是统一写为：在当前正式测试协议下，不同上下文治理路径之间存在清晰层级差异，其中 `Proposed` 对应通用向量检索方案，`Baseline C` 对应当前启发式动态记忆流。进一步的讨论章修订也将这一发现上升为更正式的理论反馈，即叙事型 AI 的记忆治理研究需要从单一线性重要性建模，转向面向结构化约束证据的更高阶建模。

与此同时，我们也根据审稿意见收紧了所有组间比较的论述：修订稿不再把任意两组之间的单次领先解释为“稳定全面优势”，而是统一要求所有结论只建立在当前正式测试协议之上。相关修改已体现在 `03-research-methodology.md`、`06-testing.md`、`07-results-evaluation.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题3：drift_rate 的有效性与误读
感谢审稿人指出 `drift_rate = 0` 被过度解释为“未发生叙事漂移”的问题。我们完全接受这一批评，并在本轮修订中进一步调整了整个评测主线，使旧 `drift_rate` 不再承担主结果判断功能。

修订稿现明确写道：旧的启发式 `drift_rate` 未能检测到漂移，但这并不等于漂移不存在。鉴于该指标本身对深层叙事逻辑断裂不够敏感，我们已将主结果切换为更可复核的四组三分类漂移评测：程序化规则优先给出 `correct / contradiction / ambiguous`，必要时再由独立 Judge 做语义纠偏，并同时报告 `accuracy` 与 `non-contradiction`。这样修改后，论文不再把 `drift_rate = 0` 当作“系统没有深层连贯性问题”的证据，而是把它降格为旧工具局限的例子。相关修改已写入 `03-research-methodology.md`、`06-testing.md`、`07-results-evaluation.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题4：探索性个案研究（N=6）的整合问题
感谢审稿人指出 `3.2.2` 与 Figure 3-1 在原稿中处于相对孤立的状态。我们接受这一批评，并在最新修订中进一步收紧方法主线：不再保留该小样本探索性个案分支，也不再将其作为正式方法论组成部分。

具体而言，修订稿已在 `03-research-methodology.md` 中整节删除 `3.2.2 Exploratory Case Studies`，并移除 Figure 3-1 及其相关描述；在方法章中将证据主线统一收束为结构化日志、并发压测、正式四组三分类漂移评测工件、回归复测工件与独立 Judge 语义纠偏。相应地，`front-matter.md`、`images/README.md` 与图像素材目录中的 Figure 3-1 也已同步清理；`05-implementation.md` 与 `07-results-evaluation.md` 中原本依赖探索性个案建立的互证表述，则改写为由日志驱动问题定位、异常复现与脚本化回归场景设计所支撑。通过这一调整，论文的方法论口径进一步聚焦于 system-centric log analysis，而不再保留与核心研究问题弱相关的小样本行为观察分支；同时，讨论章也进一步明确了当前客观评估路径的学术定位，即以独立 Judge 与日志证据为主，并将未来人类反馈视为对 Judge 偏好的校准机制，而非对“未完成问卷”的补救。

## English Response

### Comment 1: Originality and Contribution
Thank you for highlighting that the previous manuscript over-emphasized “engineering reconstruction” and “cross-domain migration” without clearly articulating what new knowledge was gained from the migration process. We fully agree with this concern.

In response, we have promoted the key insight previously buried in the reflection subsection of Chapter 8 into one of the manuscript’s central theoretical claims. The revised manuscript now explicitly argues that our main contribution is not merely that we built an interactive storytelling system, nor that one retrieval path is universally superior, but that our systematic evaluation reveals a more precise methodological lesson: memory governance in narrative AI should be evaluated by whether it can reliably retrieve the structured evidence that constrains later turns. This finding motivates a broader research implication, namely that memory modeling in narrative AI should evolve from a single linear salience heuristic toward richer representations that can reason about structured constraints more directly. This revision is reflected in the abstract, the contribution subsection of the introduction, the discussion chapter, and the conclusion.

### Comment 2: Experimental Design and the Problematic Baseline B
Thank you for identifying the methodological weakness in the original RQ2 design. We agree that comparing the proposed method only against Baseline B made the original interpretation too vulnerable, because Baseline B alone could not serve as a sufficiently strong contemporary reference point.

Following your recommended path, we retained the four-group comparison, kept the unified recent-window and fixed recall budget (currently Top-5), and reorganized the manuscript around a formal four-group three-way drift benchmark as the primary result. The revised evidence now shows a clear picture: when the target is preserving facts, rules, states, and causal constraints, the generic vector-retrieval setting performs best, while the heuristic importance-ranking setting remains better than weaker baselines but still falls short of the best formal result. Accordingly, the revised manuscript no longer relies on any previous auxiliary experiment, and instead grounds its interpretation directly in the current formal benchmark. In the revised paper terminology, `Proposed` now denotes the generic vector-retrieval setting, whereas `Baseline C` denotes the heuristic dynamic-memory ranking path.

At the same time, we also tightened the interpretation of all pairwise comparisons. The revised manuscript no longer treats any single comparison as evidence of universal, all-dimension superiority, and it now requires all cross-group claims to be anchored in the same formal benchmark rather than in mixed protocols.

### Comment 3: Validity and Over-Interpretation of drift_rate
Thank you for pointing out the circular interpretation of `drift_rate = 0`. We fully accept this criticism and have substantially revised the manuscript’s interpretation of this metric.

The revised manuscript now explicitly states that our heuristic `drift_rate` proxy failed to detect drift, but this should not be equated with the absence of narrative drift. Because the construct validity of this proxy is limited, we no longer let it carry the main empirical argument. Instead, the revised manuscript adopts a more auditable four-group three-way drift benchmark in which programmatic rules assign `correct / contradiction / ambiguous` whenever possible, and an independent judge intervenes only for semantic arbitration when needed. We therefore removed the previous wording that could be read as evidence that a drift threshold had not been triggered in any substantive sense, and rewrote the results, discussion, and conclusion accordingly.

### Comment 4: The Exploratory Case Study (N=6)
Thank you for pointing out that the exploratory case-study subsection was previously too isolated from the rest of the empirical argument. We agree that, in its original form, it risked looking merely decorative.

In the latest revision, we further tightened the methodology and no longer retain this subsection as part of the formal research design. Specifically, we removed `3.2.2 Exploratory Case Studies` from `03-research-methodology.md`, deleted Figure 3-1 and its supporting assets, and consolidated the methodological evidence chain around structured logs, scripted concurrency tests, the formal four-group drift-benchmark artifacts, regression retests, and independent judge-assisted semantic arbitration. Correspondingly, the remaining cross-chapter explanations in Chapters 5 and 7 were rewritten so that issue discovery and robustness verification are grounded in log-driven diagnosis, anomaly reproduction, and scripted regression scenarios rather than in the deleted small-sample observational subsection. This revision makes the empirical design more focused, more defensible, and more consistent with the manuscript’s core system-centric evaluation strategy. The discussion and conclusion chapters now also state more clearly that this objective evaluation path is not a fallback for a “missing survey,” but a deliberate methodology whose future extension lies in human-feedback or RLHF-style calibration of the judge model.
