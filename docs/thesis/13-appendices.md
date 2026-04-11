# 13 Appendices

## A. Supplementary Materials
- Testing result packages and summaries: `logs/testing_results/`（含 `concurrency_results.csv`、`ablation_results.csv`、`regression_results.csv`、`weight_sensitivity_results.csv`、`summary_notes.md`、`weight_sensitivity_summary.md`、`unified_events.jsonl`）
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
- 阶段记录说明文件位于 `docs/thesis/notes/README.md`。
- 修复与迭代记录主要位于 `fix_log/`，用于追踪问题现象、根因、修复策略与验证结果。
- 运行与测试日志主要位于 `logs/` 与 `logs/testing_results/`，用于支撑第 5–7 章中的实现、测试与结果分析结论。
- 本附录中的日志说明用于建立“阶段推进记录 → 测试证据 → 结果结论”的可追溯链路，而非替代正文中的正式分析。

## E. Engineering Notes on System Robustness
本附录汇总实现阶段为保证系统稳定运行而采取的工程性容错与降级处理。这些内容主要用于说明系统如何获得可测试、可复核的运行基线，而不构成本文关于记忆流治理、多模态时序编排或状态仲裁机制的核心研究贡献。

### E.1 Observability Guarantee in Unstable Networks
在真实交互阶段，前端多次出现 `Failed to fetch`，触发点位于日志上报流程，导致控制台出现异常噪声并干扰问题定位。其关键挑战并不只是“日志报错”，而是在弱网或链路抖动条件下，可观测性机制本身不应反噬主流程。根据修复日志与链路排查，日志上报在浏览器环境下存在 `sendBeacon` 与回退请求路径兜底不足的问题；同时在历史阶段还出现过请求重叠，放大了连接不稳定时的失败概率。对此，系统将日志上报改为“静默失败不阻塞主流程”，强化 `sendBeacon/fetch` 兜底路径并收敛异常冒泡范围，确保日志系统故障不影响主交互链路。修复后，游戏核心流程不再因日志上报失败而中断，链路稳定性与可观测性恢复到可持续运行状态。更重要的是，日志链路得以继续作为后续实验复核、异常回放和问题簇分析的证据基础。

### E.2 Fault-Tolerant Degradation for Heterogeneous Data
在部分异常回合中，前端出现白屏或渲染崩溃，常见触发条件包括 AI 返回不完整 JSON、BBCode 渲染输入为空以及地图节点缺失坐标字段。其关键挑战在于：面对异构或坏数据输入时，渲染层是否能够通过 fault-tolerant degradation 维持主交互闭环，而不是让局部异常扩散成整屏失效。其根源在于渲染层对异常输入的容错不足，关键字段缺失时仍直接参与渲染，导致组件异常传播至主视图。对此，系统在 JSON 解析链路增加保护，在 BBCode 渲染前增加空值防护，并在地图节点更新时为缺失坐标提供默认回退。经过这些处理后，界面在模拟坏数据与缺失字段场景下仍可持续渲染而不中断主流程，错误也能被日志捕获并用于后续定位。这使前端异常不再直接破坏研究对象的主交互闭环，也说明系统可以把结构化输出张力从“整屏失效”收束为“可记录、可降级、可恢复”的异常。

### E.3 Prompt Inflation and Request Race Mitigation
长轮次交互中响应时延明显升高，且历史阶段出现过请求重叠，导致连接不稳定与失败放大。问题一方面来自 system prompt 重复或历史消息累积带来的 token 膨胀，另一方面来自前后端重试策略叠加与并发触发造成的时序失衡。对此，系统收紧了上下文与重试策略：控制 system 消息数量、限制历史裁剪窗口、避免自动重试叠加，并通过交互锁保证回合串行执行。这个过程意味着实现阶段开始把提示策略与交互时序控制从经验性修补，逐步沉淀为可复用的系统规则。修复后，请求重叠风险显著下降，长轮次延迟增长趋势得到抑制，这也为后文关于上下文治理收益的评估提供了必要工程前提。

### E.4 Safe Prompt Adaptation for Image Moderation
图像生成阶段曾频繁出现 `400` 拒绝，且错误与敏感内容检测直接相关，导致图像链路稳定性下降。其根因在于剧情提示词中包含高风险词汇，触发了图像模型的内容安全过滤策略。对此，系统在提示词生成规则中加入敏感词替换与安全表达约束，统一使用低风险同义描述以避免命中过滤阈值。修复后，相关场景下图像生成成功率提升，敏感词导致的直接拒绝显著减少。这表明多模态实现不仅是能力接入问题，也涉及与模型供应方安全策略之间的工程适配。

## F. Minimal Weight Sensitivity Analysis
为避免将第 4 章中的线性权重完全建立在经验判断上，本文补充进行了一个最小规模的敏感性分析。该分析沿用正文中的 `40` 轮长轮协议，仅改变检索排序中的系数组合或角色先验，其余模型、提示模板、最近窗口与召回规模保持不变。每组配置取 `10` 个样本，结果工件保存于 `logs/testing_results/weight_sensitivity_results.csv` 与 `logs/testing_results/weight_sensitivity_summary.md`。

| Setting | Coefficients / Role Prior | Coherence Mean | Persona Mean | Latency Mean |
|---|---|---:|---:|---:|
| Current | `0.60 / 0.25 / 0.15`; `assistant=0.55, user=0.70, system=0.25` | `4.70` | `5.00` | `4395.17 ms` |
| Relevance-heavy | `0.80 / 0.10 / 0.10`; same role prior | `5.00` | `5.00` | `4010.20 ms` |
| Balanced | `0.50 / 0.30 / 0.20`; same role prior | `5.00` | `4.90` | `4828.66 ms` |
| Role-adjusted | `0.60 / 0.25 / 0.15`; `assistant=0.60, user=0.60, system=0.25` | `4.10` | `4.10` | `4365.71 ms` |

这一补充实验不用于宣称当前权重已经达到全局最优，而是用于验证其并非随意设定。结果表明，邻近系数组合会带来小幅语义波动；但当用户与 assistant 的角色先验被简单拉平时，剧情连贯性与角色保持度明显下降。就当前原型而言，这说明“保留角色区分”的设计具有最小经验支撑，而默认配置可被视为一个可解释、可复现的工程工作点，而非纯粹凭感觉选择的任意数值。

## 完成状态
- [x] 补充材料齐全
- [ ] 伦理信息完整
- [ ] Git 链接与日志可访问
