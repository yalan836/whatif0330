# 00 Abstract

## 中文摘要
在大模型驱动的多模态互动叙事中，随着交互轮次增加，如何在有限上下文预算下维持长程叙事一致性、系统响应稳定性与多模态链路协调，已成为面向真实应用部署的关键挑战。为应对这一问题，本文设计并实现了基于多模态大语言模型的智能脚本编写与动态叙事引擎(以下简称What-if)，构建了涵盖多模态反馈、状态仲裁与日志可观测性的可检验闭环架构；在此基础上，围绕不同上下文治理策略在统一正式测试协议下的收益与边界开展系统性比较。研究采用定量为主、定性为辅的混合方法：定量部分包括高并发环境下的系统鲁棒性评估、四组三分类漂移评测以及异常边界条件下的失效模式分析；定性部分基于失败样本复盘、日志回放分析与异常路径解释。

经过测试，当前What-if 在文本主链路上已达到稳定可用，并验证了最新正式测试协议下上下文治理策略差异的可观测性；进一步分析表明，跨模态异步生成中的状态强一致性，以及独立 Judge 在更广泛人类反馈下的偏好校准，仍是制约系统完全闭环验证的关键边界。

## English Abstract
Large-language-model-driven multimodal interactive storytelling faces a critical challenge for real-world deployment: as interaction rounds increase, the system must preserve long-range narrative coherence, response stability, and coordination across multimodal pipelines under a limited context budget. To address this problem, this dissertation designs and implements What-if, an intelligent scriptwriting and dynamic narrative engine based on multimodal large language models, and builds a testable closed-loop architecture integrating multimodal feedback, state arbitration, and log observability. On this basis, it conducts a systematic comparison of alternative context-governance strategies under a unified engineering setting.

Methodologically, the study adopts a mixed-methods design in which quantitative analysis serves as the primary approach and qualitative analysis provides supplementary support. The quantitative component includes robustness evaluation under high-concurrency conditions, a four-group three-way drift benchmark, and failure-mode analysis under anomalous boundary conditions. The qualitative component is based on failed-case review, log replay analysis, and interpretation of abnormal execution paths.

Testing has confirmed that the current What-if project is now stable and operational on the text mainnet, and has validated the observability of contextual governance strategy differences under the latest official test protocol. Further analysis indicates that strong state consistency in cross-modal asynchronous generation, as well as the preference calibration of independent Judges under broader human feedback, remain key constraints limiting the system’s ability to achieve fully closed-loop validation.


