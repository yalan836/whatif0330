# zh_FINAL 答辩要求逐项排查

## 1. 排查说明
- 排查对象：`docs/ppt/zh_FINAL.pptx`
- 可读核对依据：同目录逐页稿 `docs/ppt/What-if多模态互动叙事系统最终答辩_逐页演讲稿.md`
- 判定口径：
  - `已覆盖`：PPT 中已显式出现，老师能够直接感知该项内容
  - `部分覆盖`：有相关内容，但没有明确回答要求，或缺关键组成部分
  - `缺失`：当前 PPT 中没有形成可辨识的一项内容
- 本文不修改 PPT，只判断当前版本是否满足要求，并给出最小整改建议。

## 2. 总体结论
- 当前 `zh_FINAL` 的整体结构偏强于：
  - 系统背景与目标
  - 技术架构与 artefact 展示
  - 实验结果与系统结论
- 当前 `zh_FINAL` 的整体结构偏弱于：
  - Research Question 的显式列出
  - Relevant Existing Studies 的专门综述与优缺点比较
  - Methodology 的方法论说明与“为什么合适”的论证
  - Results 与 theoretical framework / existing studies 的明确回扣
- 综合判定：
  - `Artefact`：已覆盖
  - `Research Results`：部分覆盖到已覆盖之间，主体充分，但理论回扣不足，建议按“部分覆盖”处理更稳妥
  - `Research Question`：部分覆盖
  - `Methodology`：部分覆盖
  - `Relevant Existing Studies`：缺失

## 3. 逐项审查清单

### 3.1 Research Question
- 要求原文：
  - `Research Question.`
- 当前判定：
  - `部分覆盖`
- 证据页：
  - 第 `03` 页 `项目背景与目标`
  - 第 `05` 页 `研究背景与目标`
  - 第 `23` 页 `测试框架与证据链`
  - 第 `26` 页 `总结与未来展望`
- 证据摘录：
  - 第 `03` 页：`这一部分主要回答两个问题：为什么需要构建这样一个系统，以及本研究希望通过工程化设计和实验验证解决什么问题。`
  - 第 `23` 页：`项目将测试组织为功能、集成、稳定性与异常恢复四个层次，并将研究问题、假设、指标与工件进行一一映射。`
- 判断理由：
  - 当前 PPT 确实在讲“研究目标”“研究问题意识”和“研究问题与测试映射”；
  - 但没有一页明确列出 `RQ1 / RQ2 / RQ3`，也没有把问题写成正式的 Research Question 形式；
  - 在答辩场景下，老师很可能会觉得你“有研究动机，但 Research Question 没有被清晰展示”。
- 风险等级：
  - `高`
- 容易被追问的点：
  - 你的具体研究问题是什么？
  - 你后面实验分别在回答哪一个问题？

### 3.2 Relevant Existing Studies
- 要求原文：
  - `Relevant Existing Studies – What studies have already been done on your specific topic? What are their strengths and weaknesses? How does your work fit among them?`
- 当前判定：
  - `缺失`
- 证据页：
  - 当前演讲稿 `01-29` 页中未发现专门的相关研究综述页
- 证据摘录：
  - 无直接对应页
- 判断理由：
  - 当前 PPT 讲了背景、技术架构、记忆流机制、实验结果，但没有讲：
    - 该主题已有哪几类研究
    - 它们各自优点与不足
    - 你的工作在这些研究中的定位
  - 这部分在论文 `docs/thesis/03-literature-review.md` 中是有材料的，但没有进入当前 PPT。
- 风险等级：
  - `极高`
- 容易被追问的点：
  - 你的工作和 RAG / ReAct / Narrative Planning / Generative Agents 的关系是什么？
  - 你的创新究竟是技术实现，还是已有研究的工程整合？

### 3.3 Methodology
- 要求原文：
  - `Methodology – What methodology have you chosen to conduct your research? Why is this a good approach?`
- 当前判定：
  - `部分覆盖`
- 证据页：
  - 第 `21` 页 `系统日志与性能分析`
  - 第 `23` 页 `测试框架与证据链`
  - 第 `24-25` 页 `并发结果与主链路稳定性 / 对照实验与回归结果`
- 证据摘录：
  - 第 `21` 页：`为了支撑实验分析，系统构建了专门的日志与性能采集机制。`
  - 第 `23` 页：`项目将测试组织为功能、集成、稳定性与异常恢复四个层次，并将研究问题、假设、指标与工件进行一一映射。`
- 判断理由：
  - 当前 PPT 已经呈现了实验设计、日志、证据链和测试框架；
  - 但没有显式说明：
    - 你采用的是 `Mixed Methods`
    - 研究哲学是 `Pragmatism`
    - 研究策略是 `Design Science + Empirical Software Engineering`
    - 为什么这种方法适合研究一个 LLM 多模态互动叙事 Web 系统
  - 也就是说，你展示了“怎么测”，但没有完整展示“为什么这种 methodology 合理”。
- 风险等级：
  - `高`
- 容易被追问的点：
  - 你的研究到底是系统实现、实验研究，还是设计科学研究？
  - 为什么你的方法足以回答研究问题？

### 3.4 Artefact
- 要求原文：
  - `Artefact – what was your technical work? A brief demo may be conducted.`
- 当前判定：
  - `已覆盖`
- 证据页：
  - 第 `07-10` 页 `技术架构总览 / 总体架构图 / 动态记忆流机制 / 实现流水线架构`
  - 第 `12-19` 页 `核心交互流程与亮点` 到 `双模态生成与沉浸感增强`
- 证据摘录：
  - 第 `07` 页：`系统整体采用前后端分层协同的架构。`
  - 第 `10` 页：`由此形成的并不是单次请求流程，而是一套具备前置校验、同步主链、异步扩展和观测能力的完整实现流水线。`
  - 第 `17` 页：`异步回填机制不仅提升了体验连续性，也使全过程得以沉淀为可回放、可检查的研究工件。`
- 判断理由：
  - 当前 PPT 对 artefact 的展示非常充分，已经覆盖：
    - 系统目标
    - 架构
    - 关键机制
    - 交互流程
    - 模块设计
    - demo 可讲位置
  - 如果需要 brief demo，当前第 `13-17` 页也具备较好演示入口。
- 风险等级：
  - `低`
- 优势点：
  - 这是当前 PPT 最强的一部分，也是你答辩中最能建立可信度的部分。

### 3.5 Research Results
- 要求原文：
  - `Research Results – Note the results of your research in detail. Relate these back to your theoretical framework and discuss how the results support or contradict existing studies`
- 当前判定：
  - `部分覆盖`
- 证据页：
  - 第 `21-25` 页 `系统日志与性能分析` 到 `对照实验与回归结果`
  - 第 `27-28` 页 `成果、讨论与展望 / 结论与未来工作`
- 证据摘录：
  - 第 `22` 页：`系统在逻辑一致性与响应效率两方面都取得了较为积极的表现。`
  - 第 `24` 页：`并发测试覆盖多个并发档位，结果显示请求成功率保持在较高水平。`
  - 第 `25` 页：`Proposed 方案相对于全量历史拼接的 Baseline A 具有明显优势，而轻量检索基线仍表现出较强竞争力。`
- 判断理由：
  - “研究结果本身”已经写得相对充分，尤其是：
    - 性能结果
    - 并发稳定性
    - 对照实验
    - 回归结果
    - 结论边界
  - 但这个要求还有两层当前 PPT 没充分做到：
    - 结果如何回扣到你的 theoretical framework
    - 结果如何支持或反驳 existing studies
  - 换言之，“结果是什么”写了，“结果放在研究语境里意味着什么”还没完全写。
- 风险等级：
  - `中高`
- 容易被追问的点：
  - 这些结果如何支持你在 literature review 中的定位？
  - 你的结果是支持既有研究，还是说明了新的边界？

## 4. 风险汇总

### 高优先级缺口
- `Relevant Existing Studies`：当前基本缺失，最可能被老师直接指出。
- `Research Question`：没有显式 RQ 页，容易被认为研究 framing 不够标准。
- `Methodology`：缺少“方法论名称 + 为什么合适”的直接表达。

### 中优先级缺口
- `Research Results` 的理论回扣不足：
  - 结果有了
  - 但“回到理论框架/既有研究”的解释还不够

### 低优先级缺口
- `Artefact`：当前充分，不是主要问题。

## 5. 整改计划

## 5.1 最小改动版
- 目标：
  - 在不大改主结构的前提下，让 5 项要求都能被老师清晰感知。
- 建议改动：
  - 在第 `05` 页 `研究背景与目标` 中显式加入 `RQ1 / RQ2 / RQ3`
  - 在第 `20` 页 `实验验证与成果展示` 前后插入 1 页 `Methodology`
  - 在第 `06` 页 `技术架构与选型` 前插入 1 页 `Relevant Existing Studies`
  - 在第 `25` 或 `27` 页增加 2-3 句“结果与既有研究/理论框架的关系”
- 预计新增页数：
  - `2` 页

## 5.2 稍稳妥版
- 目标：
  - 让 PPT 更接近标准 research presentation，而不仅是系统展示。
- 建议页序：
  - `03` 项目背景与目标
  - `04` 新增：Research Question
  - `05` 新增：Relevant Existing Studies
  - `06` 新增：Methodology
  - 后续技术架构与 artefact 页整体后移
  - 结果页最后新增 `Results vs Existing Studies / Theoretical Framework`
- 预计新增页数：
  - `3-4` 页

## 5.3 每项具体补法

### A. 补 Research Question
- 推荐插入位置：
  - 放在现有第 `05` 页之后
- 推荐标题：
  - `Research Questions`
- 建议写入：
  - `RQ1: Can the system maintain a stable end-to-end interaction loop under high-freedom multi-turn input?`
  - `RQ2: Does the memory-flow strategy provide measurable benefits over simplified baselines?`
  - `RQ3: Can the system maintain consistency under long-context interaction?`
- 这样做的好处：
  - 后面第 `23-25` 页实验结果就能逐项回扣。

### B. 补 Relevant Existing Studies
- 推荐插入位置：
  - 放在“研究背景与目标”后、“技术架构与选型”前
- 推荐标题：
  - `Relevant Existing Studies and Positioning`
- 建议内容来源：
  - `docs/thesis/03-literature-review.md`
- 建议最少包含 4 列：
  - 方向
  - 代表研究
  - strengths / weaknesses
  - your positioning
- 推荐覆盖：
  - RAG
  - ReAct
  - Narrative Planning
  - Generative Agents

### C. 补 Methodology
- 推荐插入位置：
  - 放在相关研究之后、技术实现之前
- 推荐标题：
  - `Methodology`
- 建议内容来源：
  - `docs/thesis/04-research-methodology.md`
- 建议明确写出：
  - `Mixed Methods`
  - `Pragmatism`
  - `Design Science + Empirical Software Engineering`
  - 为什么适合研究“LLM 多模态互动叙事 Web 系统”

### D. 强化 Research Results 的理论回扣
- 推荐插入位置：
  - 放在第 `25` 页 `对照实验与回归结果` 后，或并入第 `27-28` 页
- 推荐标题：
  - `How Results Relate to Existing Studies`
  - 或 `Results Against Theoretical Framework`
- 建议写入：
  - 哪些结果支持“记忆治理比全量拼接更合理”
  - 哪些结果表明“轻量检索基线仍然很强”
  - 哪些结果说明现有研究对多模态工程稳定性论证不足

## 6. 最终建议
- 如果你时间非常紧：
  - 先补 `Research Question + Related Studies + Methodology` 这三块
- 如果你还能再补一页：
  - 再加一页 `Results vs Existing Studies`
- 如果你不想明显增加页数：
  - 也至少要把这四项内容并入现有页标题和口播中，否则老师会觉得你的答辩更像系统展示，而不是完整研究汇报
