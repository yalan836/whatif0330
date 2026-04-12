# 06 Evaluation Setup修改建议执行计划（基线与证据对齐）

## Summary
本轮执行目标不是继续做“只改论文表述”的表面修订，而是把第 06 章的评估设置与真实脚本、真实工件、跨章结论重新对齐。根据当前仓库实况，`06-testing.md` 已经部分写成“Baseline A = 朴素滑动窗口/静态截断”，但真实实现仍是“Baseline A = 全量历史拼接”；如果直接沿用当前正文口径，会与 `runAblation.ts`、`route.ts` 及现有结果工件发生实质冲突，不符合“论文必须绑定真实实现与真实数据”的既定约束。因此，本轮执行必须同时覆盖脚本修正、结果重跑、正文回写与证据摘要同步。

## Current State Analysis
当前 `docs/thesis/06-testing.md` 已完成三项部分修订：其一，`Throughput` 定义前已加入“吞吐上限受外部 API 配额与工程脚本约束”的免责声明；其二，`6.4` 已对自建并发脚本给出工程辩护，并诚实写明当前脚本基于 `Promise.all` 与 Node 事件循环；其三，`qwen-plus` judge 的 `temperature=0`、JSON 输出字段和评分维度已写入正文。这部分可以保留，但仍需与后续代码和结果同步后再做最终润色。

当前最关键的冲突在于 Baseline A 的真实实现。`scripts/testing/runAblation.ts` 里，`baseline_a` 仍被设置为 `contextLimit: 999`、`ragLimit: 0`；`app/api/ai/text/route.ts` 里，`experimentGroup === "baseline_a"` 仍直接返回 `combinedMessages: [...body.messages]`，并把策略标记为 `full_history`。这意味着现有代码和现有 `ablation_results.csv`/`summary_notes.md` 所对应的实验，真实含义仍是“几乎全量历史拼接”，并不是用户要求的新口径“Naive Sliding Window Truncation”。

跨章文本也存在旧口径残留。`docs/thesis/03-research-methodology.md` 仍把 Baseline A 写成“直接拼接几乎全部历史消息”；`docs/thesis/07-results-evaluation.md` 仍按“全量历史堆叠”解释 Baseline A，并用现有数值论证 Proposed 优于“直接堆叠全部历史”；`docs/thesis/00-abstract.md`、`docs/thesis/01-introduction.md` 与 `docs/thesis/09-conclusion.md` 也保留了“全量历史拼接/堆叠”作为正式基线表述。若 Baseline A 被真实改造成静态滑动窗口，上述章节的比较逻辑、统计解释和结论强度都必须连动修正。

并发测量链路方面，`scripts/testing/runConcurrency.ts` 的组织方式与第 06 章当前文字基本一致：它以多个异步 worker 配合 `Promise.all` 发起请求，并把统一日志写入 `unified_events.jsonl`。但更底层的 `scripts/testing/lib/httpClient.ts` 仍使用 `Date.now()` 计算 `durationMs`，因此如果本轮要把“如何控制脚本自身计时开销”写得更扎实，最好同步把请求级计时切换到 `performance.now()` 这一单调高精度时钟；否则正文只能停留在“诚实承认边界”，无法给出更强的工程防御。

证据摘要文件 `logs/testing_results/summary_notes.md` 也需要纳入同步范围。它仍保留 `Survey` 模板占位说明，与前序方法章“删除问卷模板口径”的要求冲突；同时它对并发压测的说明仍是较粗的 “Node/TypeScript worker + Promise.all 自建实现”，尚未明确高精度计时与应用层负载边界。该文件既被第 07 章直接引用，又承担工件摘要作用，因此不能继续保留与正文冲突的旧描述。

## Proposed Changes
### 1. 修正 Baseline A 的真实实现
首先修改 `app/api/ai/text/route.ts`。`baseline_a` 分支不再返回全量 `body.messages`，而是改成与其他组共享同一最近窗口预算，仅保留 `safeContextLimit` 对应的最近消息，不执行任何额外历史召回；`retrievalMetadata.strategy` 同步改为更准确的标识，例如 `naive_sliding_window`。这样服务端实际行为才能与新的学术定义一致，即“只看最近窗口，不看更早历史”。

随后修改 `scripts/testing/runAblation.ts`，把 `baseline_a` 的实验参数从 `contextLimit: 999, ragLimit: 0` 改为 `contextLimit: 15, ragLimit: 0`，并保持 Baseline B / C / Proposed 继续使用统一的最近窗口 `15` 与召回规模 `5`。这一步的目的不是“包装已有结果”，而是让实验协议本身真正变成“Baseline A（静态滑动窗口） vs Baseline B（最近窗口 + 轻量启发式召回） vs Baseline C（最近窗口 + embedding 检索） vs Proposed（最近窗口 + 相关且重要的历史）”。

### 2. 增强并发测量的真实性边界
修改 `scripts/testing/lib/httpClient.ts`，把请求级时延 `durationMs` 的计时从 `Date.now()` 改为 `performance.now()`，并保留 `Date.now()` 仅用于 ID 生成和 `Retry-After` 的日期解析。必要时同步调整 `scripts/testing/runConcurrency.ts` 中总耗时与 `throughput_rps` 的计算，使其也基于单调时钟而非系统壁钟。这样可以在不虚构 `worker_threads` 的前提下，真实提升计时精度，并为第 06 章新增“高精度时间戳”辩护提供实现依据。

该部分不会把并发脚本包装成 TCP 层基准测试工具。正文和摘要工件将继续明确：当前方案衡量的是应用层请求在统一 payload、统一退避、统一日志写入约束下的工程承载表现，而不是脱离外部 API、连接池和 Node 事件循环影响的理论极限吞吐。

### 3. 透明化 Judge 协议
`scripts/testing/runAblation.ts` 中 judge 调用已固定 `temperature: 0`，但当前 system prompt 只给出“1 很差，5 很好”的粗粒度说明。执行时应把 judge prompt 扩展成更明确的 1-5 分锚点，至少分别覆盖“致命事实冲突/严重断裂/基本可接受/较连贯/高度连贯”和“人设失真/明显漂移/部分保持/较稳定/高度一致”两条评分轴，同时继续只允许输出 `coherence_score_1_5`、`persona_retention_score_1_5` 和 `rationale` 三个 JSON 字段。这样第 06 章关于 Judge 不是黑盒的说明，才与真实脚本完全一致。

在正文层面，`docs/thesis/06-testing.md` 的 `6.4` 应保留 `qwen-plus`、`temperature=0`、结构化 JSON 输出与评分锚点摘要，并把它们写成“评分协议说明”，而不是泛泛而谈的模型介绍。

### 4. 重新生成与回写实验工件
由于 Baseline A 的实现会发生实质变化，现有长轮消融结果不再可沿用。执行时需要重新运行 `npm run test:ablation`，并据新的 `ablation_results.csv` 重写 `logs/testing_results/summary_notes.md` 中的 Ablation 段、推断统计段和 Limitations 段。若并发计时改为 `performance.now()`，还应重新运行 `npm run test:concurrency`，以避免第 06 章和第 07 章继续引用旧时钟产生的数值。

若新的 Baseline A 结果导致“Proposed 相比 Baseline A”不再呈现当前幅度的优势，则论文必须无条件跟随新工件改写，而不能保留旧结论。执行时应把“结果更新优先级”明确设为：真实脚本与新工件高于既有正文，高于任何已经写好的概括句。

### 5. 同步所有受影响的论文章节
`docs/thesis/03-research-methodology.md` 需要把实验表中的 Baseline A 改写为“基于静态滑动窗口的朴素截断策略”，并把相关比较逻辑改成“只看最近窗口 vs 最近窗口+召回 vs 最近窗口+召回+重要性”，不能再写“全量历史拼接”。

`docs/thesis/06-testing.md` 需要在保留已完成修订的基础上做二次校准：一方面把 Baseline A 的文字改成与脚本一致的静态滑动窗口；另一方面把并发脚本的防御写成“为何不用成熟工具 + 当前高精度计时和应用层边界如何控制误差”的完整版本；同时继续保留吞吐免责声明和 `qwen-plus` judge 协议透明化说明。

`docs/thesis/07-results-evaluation.md` 需要依据重跑后的新数值重写 `7.1.2`、RQ2 和 RQ3 中所有涉及 Baseline A 的描述。这里不仅是改名称，更要改解释逻辑：一旦 Baseline A 从“全量历史堆叠”变成“静态滑动窗口”，当前“Proposed 优于全量堆叠”的论证价值会下降，文本必须转而强调 Proposed 相对“只看最近窗口”的附加价值或代价，而不是沿用旧语义。

`docs/thesis/00-abstract.md`、`docs/thesis/01-introduction.md` 与 `docs/thesis/09-conclusion.md` 也要按新结果和新基线定义同步回写，删除“全量历史拼接/堆叠”作为正式 Baseline A 的表述，避免摘要、引言、结果、结论出现两套基线定义。

`logs/testing_results/summary_notes.md` 需要删除 Survey 占位段，并把并发限制与 Judge 协议改写成与第 06 章一致的口径。若执行后发现 `front-matter.md`、`images/README.md` 或其他章节仍残留“全量历史拼接”作为正式 Baseline A 的文字，再做最小补丁清理。

## Assumptions and Decisions
本计划采用“真实改实现，再改论文”的路线，而不采用“只包装 Baseline A 文字定义”的路线。原因是当前脚本与正文已经产生实质冲突，若不改脚本，后续所有论文描述都会构成对实现和数据的误述。

本计划不虚构 `worker_threads`、`performance.now()` 已经存在、或外部成熟压测工具已参与实验。若执行阶段未完成高精度时钟改造，则第 06 章只能继续维持“诚实承认边界”的较弱表述；若改造完成，则正文可将“高精度请求级计时”写成真实防御，但仍不把结果表述成网络层极限 benchmark。

本计划默认 `Baseline A` 的新正式定义为“与其他组共享相同最近窗口预算，但不做任何更早历史召回”，并以 `15` 作为静态窗口大小、`5` 作为其他组的额外召回上限，因为这组预算已经在方法章与当前脚本中形成统一的工程参数基础。

本计划默认接受重跑带来的结果变化，并要求所有论文结论让位于新工件。若重跑后发现 Proposed 仅在语义层成立、在成本层不再优于 Baseline A，这一收缩也必须原样写入正文。

## Verification Steps
首先执行代码级验证。修改完成后，运行 `npm run lint`，并用诊断工具检查 `app/api/ai/text/route.ts`、`scripts/testing/runAblation.ts`、`scripts/testing/runConcurrency.ts`、`scripts/testing/lib/httpClient.ts` 是否引入新的 TypeScript 错误。

随后执行实验工件重建。至少重新运行 `npm run test:ablation`；如果并发测量链路已切换高精度计时，则同步运行 `npm run test:concurrency`。必要时保留 `npm run test:regression` 原结果不变，因为本轮用户意见并未要求改动回归协议本身。

接着做工件一致性核查。应检查新的 `ablation_results.csv` 中 Baseline A 的 `input_tokens` 是否明显回落到最近窗口量级，而不再接近旧的全量历史水平；若并发已重跑，则检查新的 `concurrency_results.csv` 是否与正文中的时延、吞吐、重试解释一致。

最后做全文残留清理。通过全文检索确认正式基线定义中不再出现“Baseline A = 直接拼接几乎全部历史消息”或“无记忆流 = 全量历史堆叠”这类旧表述；同时确认 `summary_notes.md` 中 Survey 占位已删除，`06-testing.md`、`03-research-methodology.md`、`07-results-evaluation.md`、`00-abstract.md`、`01-introduction.md`、`09-conclusion.md` 对 Baseline A、自建并发脚本和 Judge 协议的描述完全一致。
