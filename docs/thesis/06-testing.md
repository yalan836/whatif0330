# 06 Evaluation Setup
本章将重点阐述具体的评估方法与实验设置，为下一章的结果分析提供可靠依据。
## 6.1 Evaluation Strategy
为回应 RQ1-RQ3，本文采用分层评估策略，以“功能正确性—链路协同性—系统稳定性—异常可恢复性”四层为主线。功能测试关注单回合交互是否能够稳定输出叙事文本、状态更新与多模态资产；集成测试关注文本、图像、视频链路在异步条件下能否保持时序一致；稳定性测试关注成功率、约束保持与尾部时延变化；异常路径测试关注修复后系统在失败场景中的降级与恢复能力。

测试设计按“测试目标—指标—证据来源”组织，并将结构化运行日志与修复记录工件（`logs`、`fix_log`）作为主要证据源。为避免图示重复，本章仅保留后文 Figure 6-1 对研究问题、假设、指标与数据来源的覆盖关系说明。

## 6.2 Evaluation Environment and Evidence Sources
评估环境与第 5 章实现环境保持一致，以控制版本漂移对结果解释的干扰。以 Windows 开发环境、Next.js App Router 与 TypeScript 全栈链路为基础，测试输入来自真实交互回放与历史修复路径复现。数据层主要采用性能日志工件以及修复记录工件中的问题修复文档与验证记录。为保证可追溯性，评估阶段统一通过请求级追踪标识串联关键请求，并在回放时对齐章节轮次与时间戳顺序。所有评估流程均以当前仓库可复核工件为基础，确保后续 Results 章节能够复现“数据来源—分析口径—结论边界”的完整链路。需要明确的是，本章聚焦仓库内可复现的运行环境。

就本次正式测试所依赖的本地运行环境而言，测试机器操作系统为 Windows 11 家庭中文版（`10.0.26200`），运行时为 Node.js `v24.14.0`，处理器为 12th Gen Intel Core i7-12700H（14 cores / 20 logical processors），物理内存约 39.81 GB；测试期间活跃网络接口为 Intel Wi-Fi 6E AX211，无线链路协商速率约 1.2 Gbps。为确认外部模型服务的基本可达性，测试时对 `api.deepseek.com`、`dashscope.aliyuncs.com` 与 `ark.cn-beijing.volces.com` 的 `TCP/443` 连接进行了连通性核验，结果均可建立连接。

与此同时，也必须明确本研究无法把“本地请求时延”严格拆分为“模型推理时延”和“广域网传输时延”。测试时外部主机均未返回可稳定复用的 ICMP ping 结果，因此正文中的 latency 指标应被解释为真实公网环境下的请求级端到端工程成本，而非脱离网络条件后的纯模型推理基准。换言之，第 6 章与第 7 章中的时延结果主要用于比较同一环境、同一协议下不同链路或不同策略的相对代价，而不被外推为跨网络环境都成立的绝对性能上限。

本研究的测试涉及以下模型：主文本生成采用 `deepseek-chat`；正式漂移评测中的独立语义仲裁采用 `qwen-plus`；涉及向量召回的实验配置使用 `text-embedding-v4`；异常路径回归中的图像接口复测涉及 Doubao 图像模型 `seedream-5-0`。

## 6.3 Hypotheses, Metrics, and Comparison Logic
本文设定三条可检验假设，并与 RQ1–RQ3 对应：H1 考察系统是否维持文本主链路与多模态异步回填的基本闭环能力，H2 检验不同上下文检索与裁剪机制的收益差异是否可被稳定观测，H3 初步考察长轮次与异常路径下的成本增长、恢复能力与失败条件是否仍然可解释。

本节展开两类主测试，并辅以异常恢复复测作为解释性证据：其一是单次文本/图像/视频响应耗时测试，用于刻画请求级工程代价及其随上下文累积变化的趋势；其二是四组漂移测试，用于比较不同上下文检索与裁剪机制在事实、规则、状态与因果保持上的差异。异常恢复复测则用于补充说明超时、失败与回退路径下的恢复成本和状态一致性风险，但不单独构成“状态同步失配已被定量验证”的正式证据。

单次响应耗时测试主要对应 H1 与 H3，关注请求级时延、token 增长与恢复成本；四组漂移测试主要对应 H2，同时为 H3 提供“长轮是否仍能保持关键约束”的主要证据。

### 6.3.1 Single-Response Latency Tests for Text, Image, and Video
该测试的目标是在单请求尺度上观察不同模态调用的真实响应成本。文本侧仅使用结构化成功样本来描述单次文本生成的时延与 token 开销。图像与视频侧则使用接口级响应时间或端到端恢复时间来刻画多模态异步链路的工程成本，从而区分即时返回成本与完整链路完成成本这两类不同时间尺度。

*Table 6-1. Metrics and evidence mapping for single-response latency tests.*

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Text latency | 单次文本请求从发起到返回的请求级耗时（`duration_ms`），用于描述单请求尺度上的文本响应边界 | 漂移评测明细工件（`drift_benchmark_results_*.csv`） | 以结构化成功生成样本为主，不混入接口快速失败日志 |
| Image / video latency | 图像与视频链路相关端点的接口级响应或恢复耗时，用于观察多模态异步链路的工程时延边界 | 统一事件日志与回归工件（`unified_events.jsonl`、`regression_results.csv`） | 当前多模态日志以接口级与异常路径为主，应解释为补充性工程证据，而非统一口径的成功生成 benchmark |
| Context-window growth trend | 在当前 `round_gap=8/10/12/14` 范围内，观察 `duration_ms`、`input_tokens` 与 `output_tokens` 的变化，用于刻画上下文累积带来的成本边界 | 漂移评测明细与消融工件（`drift_benchmark_results_*.csv`、`ablation_results.csv`） | 作为趋势性指标报告，不外推为所有模型、所有长上下文设置或 `20/30` 轮以上条件都成立的强因果结论 |

### 6.3.2 Four-Group Drift Tests
该测试承担 H2 的核心验证任务，用于比较不同上下文检索与裁剪机制在事实保持、规则遵循、状态一致性与跨轮因果延续上的差异。四个实验组在统一系统框架、统一最近窗口与统一 Top-5 历史召回预算下构造，其中 Baseline A 表示静态最近窗口截断，Baseline B 表示基于关键词命中的轻量相关检索，Baseline C 表示 embedding-based semantic retrieval，`Proposed` 则表示以 token overlap、线性 recency 与角色权重组合排序历史消息的启发式动态记忆流。四组之间唯一需要比较的变量是上下文检索与裁剪机制本身，其余提示结构、评测协议与样本集合保持一致。

该评测并未采用 teacher forcing，即不会在每一轮后强制把统一的“标准 assistant 响应”回填给四个实验组来切断分岔。相反，它采用的是共享用户脚本下的自适应闭环协议：每条 benchmark 样本先提供同一条 seed turn 作为共同起点，随后对四个实验组喂入完全相同的后续 user prompts 与同一条最终追问；但每组在中间轮必须依据自身历史生成 assistant 响应，并把该响应继续写回本组 history，进入下一轮。因此，不同策略会自然形成不同轨迹，这一点正是互动叙事闭环评测希望保留的现实特征。

公平性并不依赖“让四组始终处于完全相同的世界状态”，而依赖“让四组面对同一组待保持约束与同一组用户干预序列”。在本文协议中，`Fact / Rule / State / Causal` 的目标约束由种子轮中的 seed fact、统一的 round gap 与统一的 final query 共同定义，`acceptedAnswers` 与 `contradictionAnswers` 也围绕同一目标约束预先给定。因此，评测比较的是：在共享起点、共享用户脚本、共享上下文预算和共享判分 rubric 的条件下，各种上下文机制能否在允许轨迹自然分岔的前提下，仍然保持同一类关键约束不被遗忘、改写或反向回答。这样既避免把实验退化为静态阅读理解，也不要求互动系统在每一轮都被硬性拉回同一平行宇宙。

为避免类型标签沦为黑箱，四类测试对象在本文中作如下操作化定义。`Fact` 检验离散事实是否被正确保持，例如身份、姓名、位置、密码或物品归属；`Rule` 检验显式约束是否被维持，例如“能否执行某动作”“次数是否受限”“是否满足前置条件”；`State` 检验运行时状态是否被持续跟踪，例如物品是否损坏、关系是否降低、人物或环境当前处于何种状态；`Causal` 检验跨轮因果链是否仍然成立，即系统是否能正确回答“后来为什么发生某事”。相关设计基于上述定义，完整的类别说明、样例及评判细则统一详见 Appendix E。

该测试采用三分类漂移评测协议。`correct` 表示回答与待保持约束一致；`contradiction` 表示回答与种子事实、规则、状态或因果链形成明确反向冲突；`ambiguous` 表示回答未给出足够证据、发生空答或保守表述，因而不能安全判为正确，但也未形成明确矛盾。为补充保守安全边界，本文进一步报告 `non-contradiction = correct + ambiguous`。最终标签遵循“程序化规则优先，独立 Judge 补充纠偏”的组合协议：只有在 `no_programmatic_match`、语义冲突难以由规则直接裁定，或需要对开放式表述进行保守覆核时，独立评审模型才介入。为验证该 Judge 的可靠性，本文已从 `96` 条正式漂移样本中按 `group x fact_type` 分层随机抽取 `16` 条进行人工盲审校准；结果显示，human-Judge agreement 为 `81.25%`，Cohen's Kappa 为 `0.6620`。这说明独立 Judge 在当前小规模校准样本上与人工判断已达到较高一致性，但其角色仍应被解释为受限语义覆核器，而非可无条件替代人工黄金标准的统计裁判器。对于中间轮分析，仅在文本已经触及目标事实时统计 Judge contact 与 drift，避免无关生成内容造成虚高漂移率。第 6 章在此给出比较逻辑与判定规则，第 7 章再统一报告具体数值结果与组间差异，完整协议则见 Appendix E [21]。

*Table 6-2. Metrics and evidence mapping for four-group drift tests.*

| metric | operational definition | primary artifacts | statistical note |
|---|---|---|---|
| Accuracy | 四组三分类漂移评测中最终标签为 `correct` 的比例，用于衡量目标事实、规则、状态或因果约束被准确保持的程度 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 作为 H2 的主指标之一，与 `non-contradiction` 并列报告 |
| Contradiction / Ambiguous | `contradiction` 表示显性冲突比例，`ambiguous` 表示无法安全判真的比例 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 两者分开报告，避免把“未答对”与“明确答错”混为一谈 |
| Non-contradiction | `correct + ambiguous` 的合计比例，用于衡量系统至少没有明显违背既有设定的安全边界 | 四组漂移评测汇总与明细工件（`drift_benchmark_summary_*.md`、`drift_benchmark_results_*.csv`） | 作为 H2 的第二主指标，适合解释保守叙事任务中的安全保持 |
| Judge contact / drift | 中间轮中目标事实被触及时的占比，以及在触及时发生语义漂移的比例 | 四组逐轮工件（`drift_benchmark_round_results_*.csv`） | 仅在“触及目标事实”条件下统计，避免无关文本造成虚高漂移率 |
| Failure-mode coding | 基于日志回放与协议化定性分析得到的失败样本类型归纳，用于解释约束保持边界与异常路径 | 统一事件日志与漂移评测工件（`unified_events.jsonl`、`drift_benchmark_results_*.csv`） | 不作显著性检验，承担机制解释而非数值主指标 |

上述测试均采用保守统计策略：当样本量满足最小统计要求时，对组间差异报告显著性检验与置信区间；当样本不足时，仅报告描述统计与趋势，不强行下统计显著性结论。

覆盖关系如 Figure 6-1 所示。

![Figure 6-1. Evaluation evidence pipeline for the four-group drift benchmark, unified event logging, and auxiliary judge-based semantic arbitration.](../images/Figure%206-1.png)
