# Response Letter

## 中文修改说明

### 核心问题1：原创性贡献的论述
感谢审稿人指出稿件此前过度强调“工程化重构”和“跨域迁移”，而未充分提炼出迁移过程中产生的新知识。根据该意见，本轮修订已将原本埋在讨论章反思段中的关键洞察上升为独立的理论启示，并同步改写摘要、引言贡献段、讨论和结论。

本轮修订后，论文不再把贡献主要表述为“我们做了一个系统”，而是明确表述为：通过系统性对照评估，我们发现，直接移植的线性记忆重要性建模在规则约束型互动叙事中，可能不足以稳定捕捉具有跨回合因果约束力的“剧情锚点”。这一发现进一步引出一个更具研究意义的问题，即叙事型 AI 的记忆重要性建模需要从启发式加权向结构感知（structure-aware）演进；同时，在近无限上下文与更复杂交互环境条件下，研究重心还将继续转向精确注意力路由与多智能体一致性验证。相应修改已体现在 `00-abstract.md`、`01-introduction.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题2：实验设计中 Baseline B 的逻辑漏洞
感谢审稿人指出原始 RQ2 设计中过于依赖 Baseline B，导致“轻量检索 + 重要性量化”相对于“轻量检索”本身的结论不够稳健。根据该意见，本轮修订采用推荐方案，新增 `Baseline C`，即通用 embedding-based retrieval，对照本文的轻量可解释记忆流方案。

在实现上，本轮修订已在系统检索入口和消融脚本中加入 `Baseline C`，并以统一最近窗口与 Top-5 召回规模进行 40 轮长样本补实验。结果显示，Proposed 相较 Baseline C 在时延上显著更优，在独立 judge 评分上也明显更高。这一结果说明：在当前规则约束型互动叙事场景中，通用向量检索并不自动构成更优方案；语义最相近的记忆，未必就是对剧情连续性最重要的记忆。进一步的讨论章修订已将这一发现上升为更正式的理论反馈，即叙事型 AI 的记忆治理研究需要从线性重要性加权转向结构感知的非线性记忆锚点建模。

与此同时，我们也根据审稿意见收紧了对 Proposed 相对 Baseline B 的论述：修订稿不再模糊暗示 Proposed 对 Baseline B 存在稳定全面优势，而是明确写为“更高时延换取略高语义质量”的折中。相关修改已体现在 `03-research-methodology.md`、`06-testing.md`、`07-results-evaluation.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题3：drift_rate 的有效性与误读
感谢审稿人指出 `drift_rate = 0` 被过度解释为“未发生叙事漂移”的问题。我们完全接受这一批评，并已在结果章、讨论章和结论章中显式收紧对该指标的解释。

修订稿现明确写道：我们基于启发式规则构造的 `drift_rate` 指标未能检测到漂移，但这并不等于漂移不存在。鉴于该指标本身对深层叙事逻辑断裂不够敏感，以及独立 judge 给出的角色保持评分并非满分，我们不能将 `drift_rate = 0` 等同于“系统没有深层连贯性问题”。更审慎的结论是：当前工具尚未有效测量到更深层的叙事断裂。相关修改已写入 `07-results-evaluation.md`、`08-discussion-reflection.md` 与 `09-conclusion.md`。

### 核心问题4：探索性个案研究（N=6）的整合问题
感谢审稿人指出 `3.2.2` 与 Figure 3-1 在原稿中处于相对孤立的状态。我们接受这一批评，并在最新修订中进一步收紧方法主线：不再保留该小样本探索性个案分支，也不再将其作为正式方法论组成部分。

具体而言，修订稿已在 `03-research-methodology.md` 中整节删除 `3.2.2 Exploratory Case Studies`，并移除 Figure 3-1 及其相关描述；在方法章中将证据主线统一收束为结构化日志、并发压测、A/B/C/Proposed 消融工件、回归复测工件与独立 judge 语义评分。相应地，`front-matter.md`、`images/README.md` 与图像素材目录中的 Figure 3-1 也已同步清理；`05-implementation.md` 与 `07-results-evaluation.md` 中原本依赖探索性个案建立的互证表述，则改写为由日志驱动问题定位、异常复现与脚本化回归场景设计所支撑。通过这一调整，论文的方法论口径进一步聚焦于 system-centric log analysis，而不再保留与核心研究问题弱相关的小样本行为观察分支；同时，讨论章也进一步明确了当前客观评估路径的学术定位，即以独立 Judge 与日志证据为主，并将未来人类反馈视为对 Judge 偏好的校准机制，而非对“未完成问卷”的补救。

## English Response

### Comment 1: Originality and Contribution
Thank you for highlighting that the previous manuscript over-emphasized “engineering reconstruction” and “cross-domain migration” without clearly articulating what new knowledge was gained from the migration process. We fully agree with this concern.

In response, we have promoted the key insight previously buried in the reflection subsection of Chapter 8 into one of the manuscript’s central theoretical claims. The revised manuscript now explicitly argues that our main contribution is not merely that we built an interactive storytelling system, but that our systematic evaluation reveals a domain-specific limitation: a directly transplanted linear memory-salience heuristic is insufficient to reliably capture cross-turn causal “plot anchors” in rule-constrained interactive narratives. This finding motivates a broader research implication, namely that memory-importance modeling in narrative AI should evolve from heuristic weighting toward structure-aware modeling, and that future work should extend this line toward precise attention routing under near-infinite context and consistency validation in more complex multi-agent environments. This revision is reflected in the abstract, the contribution subsection of the introduction, the discussion chapter, and the conclusion.

### Comment 2: Experimental Design and the Problematic Baseline B
Thank you for identifying the methodological weakness in the original RQ2 design. We agree that comparing the proposed method only against Baseline B made the original interpretation too vulnerable, because Baseline B alone could not serve as a sufficiently strong contemporary reference point.

Following your recommended path, we added a new `Baseline C`, namely a generic embedding-based retrieval strategy. We implemented this baseline in the retrieval pipeline and the ablation script under the same recent-window and Top-5 recall budget used by the other lightweight settings. The new 40-turn ablation results show that the proposed method significantly outperforms Baseline C in latency and also substantially outperforms it in judge-rated narrative quality. This result indicates that, in the current rule-constrained interactive-narrative setting, generic semantic similarity does not automatically provide a better retrieval strategy. In the revised discussion chapter, we further elevate this empirical observation into a theoretical implication: the next step for memory governance research is not merely to reweight linear salience factors, but to model non-linear plot anchors in a structure-aware way.

At the same time, we also tightened the interpretation of Proposed vs Baseline B. The revised manuscript no longer treats that comparison as evidence of a universal, all-dimension superiority claim. Instead, it now states more precisely that, under the current 40-turn protocol, Proposed achieves significantly lower latency than Baseline B while also obtaining slightly higher judge-rated semantic quality; accordingly, its value is interpreted as a stronger deployable latency-quality frontier rather than as proof that one lightweight retrieval setting dominates in every possible condition.

### Comment 3: Validity and Over-Interpretation of drift_rate
Thank you for pointing out the circular interpretation of `drift_rate = 0`. We fully accept this criticism and have substantially revised the manuscript’s interpretation of this metric.

The revised manuscript now explicitly states that our heuristic `drift_rate` proxy failed to detect drift, but this should not be equated with the absence of narrative drift. Given the limited construct validity of this proxy and the fact that the independent judge still assigns non-perfect persona-retention scores, the more cautious conclusion is that our current tool did not effectively measure deeper coherence failures. We therefore removed the previous wording that could be read as evidence that a drift threshold had not been triggered in any substantive sense. This revision is now reflected in the results, discussion, and conclusion chapters.

### Comment 4: The Exploratory Case Study (N=6)
Thank you for pointing out that the exploratory case-study subsection was previously too isolated from the rest of the empirical argument. We agree that, in its original form, it risked looking merely decorative.

In the latest revision, we further tightened the methodology and no longer retain this subsection as part of the formal research design. Specifically, we removed `3.2.2 Exploratory Case Studies` from `03-research-methodology.md`, deleted Figure 3-1 and its supporting assets, and consolidated the methodological evidence chain around structured logs, scripted concurrency tests, A/B/C/Proposed ablation artifacts, regression retests, and independent judge-based semantic evaluation. Correspondingly, the remaining cross-chapter explanations in Chapters 5 and 7 were rewritten so that issue discovery and robustness verification are grounded in log-driven diagnosis, anomaly reproduction, and scripted regression scenarios rather than in the deleted small-sample observational subsection. This revision makes the empirical design more focused, more defensible, and more consistent with the manuscript’s core system-centric evaluation strategy. The discussion and conclusion chapters now also state more clearly that this objective evaluation path is not a fallback for a “missing survey,” but a deliberate methodology whose future extension lies in human-feedback or RLHF-style calibration of the judge model.
