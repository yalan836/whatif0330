# 00 Abstract

## 章节目标
- 提供论文目标、方法与关键发现的高度浓缩总结。

## 中文摘要
本研究围绕 What-if 多模态互动叙事系统，聚焦“高自由度多轮输入下如何维持系统闭环稳定与叙事一致性”这一研究问题。本文将互动叙事中的长期上下文管理问题与 Web 应用工程中的可观测、可恢复和可验证要求结合起来，把“文本生成—状态更新—图像/视频反馈—日志追踪”组织为一条可检验的系统闭环；在方法上，提出并实现了动态记忆流与启发式检索相结合的上下文治理方案，用于缓解上下文膨胀与叙事漂移。研究采用定量为主、定性为辅的混合方法：定量部分基于并发压测、A/B/Proposed 对照实验与问题簇回归复测；定性部分基于失败样本复盘与用户测试访谈。

结果显示：文本主链路在并发 1/2/4/8/16 档位均达到 100% 成功率，吞吐随并发提升且 `p95` 延迟未出现失控上升；在长轮样本中，Proposed 相比 Baseline A 的时延改进显著，但相较 Baseline B 未形成显著优势；回归复测呈现“整体有效、局部残留”的特征，关键风险集中在 5.3.3 与 5.3.7。基于上述证据，本文认为：所提出的系统在文本主链路上已达到稳定可用，并表明记忆流策略在长上下文治理中具有明确工程价值；但现有证据尚不足以支持“所有多模态路径均完全闭环稳定”的强结论。后续工作应优先收敛高复发问题簇，补全用户体验有效样本，并持续以可观测与可复核机制支撑迭代。

## English Abstract
This dissertation investigates the research problem of sustaining closed-loop stability and narrative consistency in a high-freedom, multi-turn multimodal storytelling system built on the What-if project. The study connects long-context management in interactive storytelling with web-engineering requirements for observability, recoverability, and verifiability. It models the full pipeline as a testable system loop covering text generation, state transition, image/video feedback, and traceable logging, and proposes a context-governance approach that combines a dynamic memory stream with heuristic retrieval to mitigate context inflation and narrative drift.

Methodologically, the study adopts a mixed-methods design with quantitative evidence as the primary basis and qualitative interpretation as support. Quantitative evidence comes from concurrency stress tests, ablation experiments (Baseline A/B/Proposed), and regression retests for issue clusters; qualitative evidence comes from failure-case replay and user interview observations.

The results show that the text mainline maintains 100% success across concurrency levels 1/2/4/8/16, with increasing throughput and controlled `p95` latency. In long-turn samples, the Proposed strategy is significantly faster than Baseline A, while no statistically significant advantage is observed over Baseline B. Regression retests indicate a “globally improved but locally unfinished” profile, with major residual risks concentrated in issues 5.3.3 and 5.3.7. Based on this evidence, the dissertation argues that the proposed system is stably usable on the text mainline and that memory-stream-based context governance has clear engineering value; however, the current evidence does not support a strong claim of full multimodal closed-loop stability. Future work should prioritize high-recurrence path convergence, user-evidence completion, and continued evidence-driven iteration.

## 完成状态
- [x] 已完成初稿
- [x] 已与全文结果一致
