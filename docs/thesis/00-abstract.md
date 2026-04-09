# 00 Abstract

## 章节目标
- 提供论文目标、方法与关键发现的高度浓缩总结。

## 中文摘要
本研究围绕 What-if 多模态互动叙事系统，聚焦“高自由度多轮输入下如何维持系统闭环稳定与叙事一致性”的工程问题。论文以 Web 应用工程为载体，将“文本生成—状态更新—图像/视频反馈—日志追踪”组织为可验证链路，并在长上下文场景中引入动态记忆流与启发式检索策略，以缓解上下文膨胀和叙事漂移。研究方法采用定量为主、定性为辅的混合方法：定量部分基于并发压测、A/B/Proposed 对照实验与问题簇回归复测；定性部分基于失败样本复盘与用户测试访谈。

结果显示：文本主链路在并发 1/2/4/8/16 档位均达到 100% 成功率，吞吐随并发提升且 `p95` 延迟未出现失控上升；在长轮样本中，Proposed 相比 Baseline A 的时延改进显著，但相较 Baseline B 未形成显著优势；回归复测呈现“整体有效、局部残留”的特征，关键风险集中在 5.3.3 与 5.3.7。基于上述证据，本文结论为：系统已在文本主链路上达到稳定可用，并验证了记忆流策略在长上下文治理中的工程价值，但尚不能外推为所有多模态路径均完全闭环稳定。研究进一步给出后续路径：优先收敛高复发问题簇，补全用户体验有效样本，并持续以可观测与可复核机制支撑迭代。

## English Abstract
This dissertation investigates the engineering problem of sustaining closed-loop stability and narrative consistency in a high-freedom, multi-turn multimodal storytelling system, built on the What-if project. The study models the full pipeline as a verifiable web-engineering loop, including text generation, state transition, image/video feedback, and traceable logging. To mitigate context inflation and narrative drift in long interactions, the system integrates a dynamic memory-stream mechanism with heuristic retrieval.

Methodologically, the study adopts a mixed-methods design with quantitative evidence as the primary basis and qualitative interpretation as support. Quantitative evidence comes from concurrency stress tests, ablation experiments (Baseline A/B/Proposed), and regression retests for issue clusters; qualitative evidence comes from failure-case replay and user interview observations.

The results show that the text mainline maintains 100% success across concurrency levels 1/2/4/8/16, with increasing throughput and controlled `p95` latency. In long-turn samples, the Proposed strategy is significantly faster than Baseline A, while no statistically significant advantage is observed over Baseline B. Regression retests indicate a “globally improved but locally unfinished” profile, with major residual risks concentrated in issues 5.3.3 and 5.3.7. Therefore, the dissertation concludes that the system is stably usable on the text mainline and that memory-stream-based context governance has practical engineering value, while a strong claim of full multimodal closed-loop stability is not yet supported. Future work should prioritize high-recurrence path convergence, user-evidence completion, and continued evidence-driven iteration.

## 完成状态
- [x] 已完成初稿
- [x] 已与全文结果一致
