# tab-technical-specifications

## 用途
- 给出论文研究类型判定、实验规格与统计方案的技术规范表。
- 与章节规划表联动，作为方法、实验、结果章节的执行标准。

## 研究类型归类与边界
| 项目 | 结论 |
|---|---|
| 主归类 | Web Application Engineering for LLM-driven Multimodal Interactive Systems |
| 次级归类 | 交互叙事系统（Interactive Narrative Systems） |
| 次级归类 | AI Software Engineering（多模型编排、鲁棒性、可观测性） |
| 非主归类说明 | 不是单纯“网页开发类”或“UI实现类”论文，应强调系统工程与实证评估 |

## 分章节实验与技术规格（顺序与模板一致）
| 顺序 | 章节 | 技术规格重点 | 对照组/基线要求 | 统计检验与效应量要求 |
|---|---|---|---|---|
| 1 | Abstract | 仅报告关键数值，不展开方法细节 | 无 | 无 |
| 2 | Table of Contents / List of Figures and Tables | 自动编号一致性 | 无 | 无 |
| 3 | Introduction | RQ必须可测且可映射 | 无 | 无 |
| 4 | Literature Review | 对比对象需有可复现来源 | 近5年同类系统≥6篇 | 可选定性对比，不做显著性 |
| 5 | Research Methodology | 需求、架构、选型、可复现措施必须齐全 | 与现有工程文档对照 | 记录实验假设与检验前提 |
| 6 | Technical Aspects / Solution Design | 模块输入/输出、失败路径、回退策略 | 单模型方案作为参考基线 | 无（设计章） |
| 7 | Implementation | 版本、依赖、环境、挑战修复链路 | 同版本可重复部署 | 无（实现章） |
| 8 | Testing | 功能、集成、稳定性、异常路径 | 关闭Fallback或关闭滑窗作为消融组 | 显著性检验（p值）+功效说明 |
| 9 | Results and Evaluation / Result Analysis | 延迟、成功率、吞吐、上下文衰减、回退收益 | Baseline：单模型/无回退/无异步策略 | 报告 p值 + 置信区间 + Cliff's delta/Cohen's d |
| 10 | Discussion and Reflection | 泛化条件与失效边界 | 与baseline差异原因解释 | 敏感性分析（可选） |
| 11 | Conclusion | 仅汇总经验证结论 | 与RQ对应 | 无 |
| 12 | Acknowledgements | 无技术规范 | 无 | 无 |
| 13 | References | 引用格式一致 | 无 | 无 |
| 14 | Bibliography | 与References去重 | 无 | 无 |
| 15 | Appendices | ethics、repo、journal log 必须可访问 | 附录中附实验口径说明 | 附统计原表（可选） |

## 图表技术要求（执行清单）
| 章节 | 图表下限 | 推荐类型 |
|---|---:|---|
| Introduction | 1 | 问题空间对比图 |
| Literature Review | 1 | 主题对比表 |
| Research Methodology | 3 | 架构图、时序图、状态机图 |
| Technical Design | 2 | 模块图、数据流图 |
| Testing | 2 | 测试矩阵、覆盖图 |
| Results and Evaluation | 4 | 箱线图、柱状图、曲线图、对比表 |
| Discussion and Reflection | 1 | 风险矩阵 |
| Appendices | 1 | 附录索引表 |

## 核心度量口径（统一）
- Latency：端到端响应时延（秒）
- Success Rate：任务成功率（成功任务数/总任务数）
- Throughput：Tokens/s（文本）
- Context Decay：输入Token随轮次变化趋势
- Robustness Gain：Fallback后恢复成功率
