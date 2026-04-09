# zh_FINAL 缺口补页内容

> 用途：本文件提供 4 页可直接粘贴进 `zh_FINAL.pptx` 的补充页面内容。  
> 建议做法：直接按“标题 + 页面要点 + 口播稿”填入 PPT。  
> 口径：与当前 `docs/ppt/What-if多模态互动叙事系统最终答辩_逐页演讲稿.md` 保持一致，采用正式答辩表达，不夸大结论。

## 1. Research Questions
- 建议插入位置：放在当前第 `05` 页 `研究背景与目标` 之后
- 建议页标题：`Research Questions`
- 页面要点：
  - `RQ1` 系统能否在高自由度、多轮输入条件下维持稳定的端到端交互闭环？
  - `RQ2` 动态记忆流策略相较简化基线，是否带来可量化的性能或稳定性收益？
  - `RQ3` 在长上下文持续增长条件下，系统能否维持叙事一致性与状态连续性？
  - 研究边界：当前结论主要覆盖可复现实验、日志与回放证据，不外推为所有多模态路径完全稳定。
- 建议口播稿：
  - 这一页明确本研究真正要回答的三个问题。第一，系统在高自由度、多轮输入下，能否稳定维持“生成、状态更新与多模态反馈”的端到端闭环。第二，动态记忆流策略相较简化基线是否具有可量化收益。第三，在长上下文持续累积的条件下，系统能否保持叙事一致性与状态连续性。后续关于架构、实验和结果的所有内容，都围绕这三个研究问题展开。
- 可选页脚小字：
  - `These questions guide the technical design, experimental setup, and interpretation of results.`

## 2. Relevant Existing Studies And Positioning
- 建议插入位置：放在 `Research Questions` 之后、当前第 `06` 页 `技术架构与选型` 之前
- 建议页标题：`Relevant Existing Studies And Positioning`
- 页面要点：
  - `RAG / retrieval-augmented generation`
    - Strength: 提升事实性与设定约束
    - Weakness: 未直接覆盖多模态互动叙事闭环
  - `ReAct / reasoning-action coupling`
    - Strength: 支持反馈后动态重规划
    - Weakness: 更偏通用决策任务，非叙事专域
  - `Narrative Planning / interactive storytelling`
    - Strength: 支撑角色一致性与剧情结构控制
    - Weakness: 缺少现代 Web 系统可观测性与容错讨论
  - `Generative Agents / memory-driven agents`
    - Strength: 支持长轮一致性与记忆检索
    - Weakness: 偏社会模拟，未直接提供多模态工程指标
  - `Our Positioning`
    - 本研究关注的不是单次生成质量，而是受规则约束、带状态系统、支持图像与视频回填的多模态互动叙事工程闭环。
- 建议口播稿：
  - 从相关研究看，现有工作大体可分为四类。第一类是 RAG，强调通过检索提升事实性和可追溯性；第二类是 ReAct，强调在交互过程中动态重规划；第三类是 Narrative Planning 和互动叙事研究，关注角色一致性和剧情结构控制；第四类是 Generative Agents，强调记忆驱动的长期行为连贯。它们都为本项目提供了重要启发，但也存在共同局限，即较少同时覆盖规则约束、状态系统、多模态回填以及真实 API 波动下的软件工程稳定性。因此，本研究的定位不是重复已有方法，而是把互动叙事理论与工程证据框架结合起来，验证一个 LLM 驱动的多模态互动叙事 Web 系统能否持续稳定运行。
- 可选页内表格列名：
  - `Direction | Strength | Weakness | Relation to this work`

## 3. Methodology
- 建议插入位置：放在相关研究之后、当前技术架构部分之前；如果不想前移，也可放在当前第 `20` 页 `实验验证与成果展示` 之后作为结果章节前导页
- 建议页标题：`Methodology`
- 页面要点：
  - `Mixed Methods`
    - 定量为主，定性为辅
  - `Research Philosophy: Pragmatism`
    - 强调问题解决有效性与证据可追溯性
  - `Research Strategy`
    - `Design Science`：设计并实现动态记忆流、多模态回填与规则约束系统
    - `Empirical Software Engineering`：通过统一指标、日志和实验验证方案收益与边界
  - `Why this approach is suitable`
    - 研究对象不是单纯模型，而是受用户输入、外部 API 波动和规则系统共同影响的交互 Web 系统
    - 因此既要回答“系统能否工作”，也要回答“系统为何如此工作”
- 建议口播稿：
  - 在方法上，本研究采用 Mixed Methods，也就是以定量分析为主、定性分析为辅。研究哲学选择 Pragmatism，因为我们更关注系统是否在真实问题中有效工作，以及结论是否可追溯。研究策略上，一方面采用 Design Science 去设计和实现动态记忆流、结构化状态与多模态回填机制；另一方面采用 Empirical Software Engineering，通过日志、并发实验、对照实验与回归复测来验证收益与边界。这种方法是合适的，因为我们的研究对象并不是单个模型，而是一个会受到规则约束、外部接口波动和用户输入共同影响的交互系统，所以必须同时解释“它能不能工作”和“它为什么这样工作”。
- 可选页脚小字：
  - `Methodology = Mixed Methods + Pragmatism + Design Science + Empirical Software Engineering`

## 4. Results Against Existing Studies And Theoretical Framework
- 建议插入位置：放在当前第 `25` 页 `对照实验与回归结果` 之后，或并入当前第 `27-28` 页之间
- 建议页标题：`Results Against Existing Studies And Theoretical Framework`
- 页面要点：
  - `RQ1`
    - 当前结果支持文本主链路闭环稳定
    - 但不支持“全模态链路完全稳定”的强结论
  - `RQ2`
    - Proposed 显著优于全量历史拼接基线
    - 但尚未稳定优于轻量检索基线
  - `RQ3`
    - 记忆治理有效抑制长轮漂移
    - 但工程边界仍集中在视频与异常恢复路径
  - `Relation to prior work`
    - 支持记忆检索类研究关于长轮一致性的判断
    - 同时补充了现有研究在多模态工程稳定性与可观测性上的证据空白
- 建议口播稿：
  - 从结果回扣研究问题看，第一，当前结果支持文本主链路在既定测试边界内保持稳定闭环，但并不支持把这个结论外推为全模态链路完全稳定。第二，对照实验表明，完整方案相较全量历史拼接基线具有显著优势，但相较轻量检索基线尚未形成同等强度的稳定优势，因此更适合采用“部分支持”而不是绝对支持的口径。第三，长轮结果说明记忆治理对抑制叙事漂移是有效的，但工程边界仍然集中在视频和异常恢复路径。换言之，本研究一方面支持了相关文献中关于记忆检索和结构控制的核心判断，另一方面也补充说明了现有研究在多模态工程稳定性、容错与可观测性方面仍然证据不足。
- 可选收束句：
  - `Our work supports prior theory on memory and control, but also shows that multimodal engineering stability remains an open challenge.`

## 5. 最小插入顺序建议
- 若你只想最小改动当前 `zh_FINAL`：
  - 在现有第 `05` 页后插入 `Research Questions`
  - 再插入 `Relevant Existing Studies And Positioning`
  - 再插入 `Methodology`
  - 在现有第 `25` 页后插入 `Results Against Existing Studies And Theoretical Framework`
- 若你担心页数增加过多：
  - 可把 `Research Questions` 合并进现有第 `05` 页
  - 可把 `Methodology` 合并进现有第 `20` 或 `23` 页
  - 但 `Relevant Existing Studies` 最好保留单独一页
