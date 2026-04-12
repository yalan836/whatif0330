# 06 Evaluation Setup 修改建议计划

## Summary

本轮计划聚焦 `docs/thesis/06-testing.md` 的定向重构，并按需联动 `docs/thesis/03-research-methodology.md`、`docs/thesis/07-results-evaluation.md` 与 `logs/testing_results/summary_notes.md` 的口径。目标不是重写评估章，而是在现有 `6.1–6.4` 结构内系统修复三类核心问题与一条指标定义建议：第一，为 `runConcurrency.ts` 自建并发压测脚本补上严格的工程辩护，明确为什么没有采用 `JMeter/K6/Artillery`，以及如何控制 Node 客户端自身开销对计时的干扰；第二，把 `Baseline A` 从“几乎全量历史裸拼接”重写为“静态滑动窗口朴素截断策略（Naive Sliding Window Truncation）”，使三组基线与 Proposed 的比较更专业；第三，把 `qwen-plus` 作为独立裁判的温度设置与评分 Prompt 结构从黑盒改为可解释评估协议；第四，在 `6.3` 的 Throughput 定义处前置声明：吞吐上限主要反映外部基础模型 API 配额约束下的工程承载能力，而不是本地环境的绝对性能极值。执行后，第 06 章应更像一章“评估设计的可辩护协议说明”，而不是对现有脚本和基线设定的被动交代。

## Current State Analysis

### 1. 目标文件与联动范围

- 主修改文件已确认存在：`docs/thesis/06-testing.md`
- 本轮不改动测试脚本实现，但正文修订必须严格锚定到以下真实文件：
  - `scripts/testing/runConcurrency.ts`
  - `scripts/testing/runAblation.ts`
  - `scripts/testing/runAll.ts`
  - `app/api/ai/text/route.ts`
- 经核读，当前可能需要最小联动的正文文件包括：
  - `docs/thesis/03-research-methodology.md`
  - `docs/thesis/07-results-evaluation.md`
- 原因是：
  - `03-research-methodology.md` 当前已把 Baseline A/B/C/Proposed 与 `Top-5`、最近窗口等口径写入方法章；
  - `07-results-evaluation.md` 当前对 Baseline A 的解释仍与设置章强绑定；
  - 若第 06 章把 Baseline A 重新包装为滑动窗口基线，`03/07` 至少需要核查是否存在显式冲突句。

### 2. 当前第 06 章的真实问题

#### 2.1 `6.4` 的问题：自建并发压测脚本辩护不足

- 当前 `6.4` 已直写：
  - “并发压测并非依赖 Artillery、JMeter 或 K6，而是由 `runConcurrency.ts` 以多 worker + `Promise.all` 方式发起文本请求”
- 这句诚实，但在系统评估语境下非常危险，因为它先暴露了“不是成熟工具”，却没有同步给出工程理由和防御性设计。
- 真实脚本 `runConcurrency.ts` 的现状是：
  - 并没有使用 `worker_threads` 或真正的多进程/多线程隔离；
  - 只是通过 `Promise.all(Array.from({ length: concurrency }).map(() => worker()))` 启动多个异步 worker 协程；
  - 计时使用 `Date.now()`，而不是高精度 `performance.now()`；
  - 请求层通过 `callTextEndpoint()` 进行 HTTP 调用与指数退避。
- 因此，正文中绝不能虚构“独立 Worker Threads + performance.now()”这种尚未实现的机制；只能以真实实现为基础做工程辩护：
  - 说明为何没有使用成熟压测工具；
  - 说明当前脚本测到的是“在定制长轮次/动态上下文载荷下的工程承载表现”，而不是 TCP 层面极致精确的压测极限；
  - 诚实承认 Node/JS 客户端调度开销与 `Date.now()` 计时粒度是当前方法边界。

#### 2.2 `6.3` 与 `3.5` 的问题：Baseline A 定义过像稻草人

- 当前 `6.3` 仍将 `Baseline A` 写成：
  - “全量历史堆叠”
  - “无治理的成本上界”
- 当前 `runAblation.ts` 中的真实实现也确实是：
  - `contextLimit: group.key === "baseline_a" ? 999 : 15`
  - `ragLimit: group.key === "baseline_a" ? 0 : 5`
- 这意味着真实代码里的 `Baseline A` 确实更接近“最大化保留历史”的近全量拼接，而不是评审期待的专业滑动窗口基线。
- 由于用户明确要求“不能造假，但要包装为 Naive Sliding Window Truncation”，计划中必须采用更审慎的写法：
  - 不把 `Baseline A` 说成严格固定 N 轮的滑动窗口算法；
  - 而改写为“缺少显式历史检索和重要性筛选的朴素最近窗口/直接截断策略”，本质上由上下文窗口硬约束决定其保留最近历史、丢弃更早历史。
- 这类表述在不违背当前实现的前提下，能把比较逻辑从“无治理 vs 有治理”改写成更专业的：
  - Baseline A：仅依赖最近窗口的朴素截断
  - Baseline B：最近窗口 + 轻量启发式相关历史
  - Proposed：最近窗口 + 相关且重要的历史
- 同时，需要同步核查 `03-research-methodology.md` 与 `07-results-evaluation.md` 中是否仍把 Baseline A 写成“全量历史裸拼接”的绝对稻草人。

#### 2.3 `6.4` 的问题：LLM-as-a-Judge 黑盒化

- 当前 `6.3` 已将 `qwen-plus` 独立 judge 引入为语义层评估扩展，这是优点。
- 但当前正文只写到了：
  - 使用独立千问模型 `qwen-plus`
  - 评分 `coherence_score_1_5` 与 `persona_retention_score_1_5`
- 它尚未明确两类关键评估协议：
  - 温度是否设置为 `0`
  - 评分 Prompt 的结构与分值锚点
- 真实脚本 `runAblation.ts` 已经给出可直接写入正文的事实：
  - `temperature: 0`
  - system prompt 明确要求输出 JSON，字段为 `coherence_score_1_5`、`persona_retention_score_1_5`、`rationale`
  - 分值范围 `1–5`，当前只粗写为 `1表示很差，5表示很好`
  - user prompt 会附带最近上下文、候选输出与两个评分任务。
- 因此，本轮不是要发明 Judge 协议，而是把脚本里已经存在的核心设置清晰写出来，并对 “1-5 分锚点” 做更适度的文字展开。
- 需要注意：如果要写更细的锚点定义，必须确保不超出当前脚本事实太多。最稳妥做法是：
  - 正文用概括式表述说明 1 分与 5 分代表的极端语义质量边界；
  - 若需要完整 rubric，则放入附录或明确写为“评分提示要求 judge 按 1-5 离散尺度返回结构化分值和理由”。

#### 2.4 建议项：吞吐量定义前置免责声明不足

- 当前 `6.3` 的 Throughput 定义仍然非常中性：
  - “单位时间内完成请求数，对应并发压测中的 `throughput_rps`”
- 而更关键的约束说明被放到了 `6.4`：
  - 结果反映的是在外部 API 配额约束下、经退避调整后的工程性承载表现，而不是脱离配额限制的理想吞吐极限。
- 审查意见要求把这类免责声明提前到 Throughput 定义本身，避免评审误以为吞吐是本地系统纯计算能力的直接测量。

### 3. 与真实脚本和结果工件的现成支撑

#### 3.1 并发压测脚本

- `runConcurrency.ts` 的真实特点是：
  - 并发档位：`1 / 2 / 4 / 8 / 16`
  - 通过多个异步 worker 循环发起请求；
  - 使用 `Date.now()` 统计整体运行时间和单次请求时延；
  - 通过 `callTextEndpoint()` 执行指数退避与 `Retry-After` 兼容；
  - 输出 `p50/p95/p99/avg` 与 `throughput_rps`
- `runAll.ts` 已在 `summary_notes.md` 中把该脚本总结为：
  - “Node/TypeScript worker + Promise.all 自建实现，结果反映当前 backoff 与配额约束下的工程表现。”
- 这为第 06 章的辩护段提供了现成口径。

#### 3.2 Baseline A/B/C/Proposed

- `runAblation.ts` 已明确：
  - A/B/C/Proposed 四组并存；
  - `baseline_a` 使用 `contextLimit=999`，`ragLimit=0`
  - 其他三组使用最近窗口 `15` 与 `ragLimit=5`
- 这意味着正文不能把 Baseline A 写成根本不存在的成熟滑动窗口算法，但可以写成“缺少显式检索与重要性筛选的朴素最近窗口/静态截断式基线”，并明确它由上下文硬约束决定保留最近历史。

#### 3.3 Judge 实现

- `runAblation.ts` 已明确：
  - Judge provider：`qwen`
  - Judge model：`qwen-plus`
  - Base URL：DashScope OpenAI-compatible API
  - Temperature：`0`
  - 输出格式：JSON
  - 字段：`coherence_score_1_5`、`persona_retention_score_1_5`、`rationale`
- 这些都可以直接写入第 06 章，而无需额外猜测。

## Proposed Changes

### 1. 修改 `docs/thesis/06-testing.md`

#### 1.1 重写 `6.3 Hypotheses, Metrics, and Comparison Logic`

- 保留 `H1/H2/H3` 与当前指标框架，不改动章节结构。
- 在 Throughput 指标定义处，前置加入一条限制性说明：
  - 当前吞吐上限主要反映外部基础模型提供商的 API 配额、退避策略与当前工程脚本组织方式共同作用下的承载能力；
  - 它不等价于本地运行环境的绝对性能极值。
- 将 Baseline A 的文字口径从“全量历史堆叠/无治理”收束为更专业的表达，建议写法方向：
  - “Naive Sliding Window Truncation”
  - “缺少显式历史检索与重要性筛选的朴素最近窗口/静态截断策略”
- 在此基础上重写三组比较逻辑：
  - Baseline A：只依赖最近窗口或上下文硬截断，不主动召回更早历史；
  - Baseline B：最近窗口 + 轻量启发式检索；
  - Proposed：最近窗口 + 相关且重要的历史。
- 对 Baseline A 的表述必须克制，既要避开“完全不处理”的稻草人写法，也不能虚构一个代码中不存在的严格滑动窗口实现。

#### 1.2 重写 `6.4 Execution Protocol and Scope Boundaries`

- 保留“并发压测 + 长轮消融 + 异常回归”三条执行路径。
- 对自建并发压测脚本补入一段专门的工程辩护，至少包含三层信息：
  - **为何不用 JMeter/K6/Artillery**：因为本文并发测试不仅是静态 URL 压测，还需携带动态构造的文本 payload、实验分组字段、上下文窗口配置与统一日志记录；现有脚本与论文工件链路（`unified_events.jsonl`、重试计数、trace/request/session`）深度耦合，便于维护复杂的长轮状态上下文与证据落盘。
  - **当前脚本的真实控制措施**：使用多个异步 worker、统一的 `callTextEndpoint()` 封装、指数退避、`Retry-After` 兼容，以及在请求发起和响应返回时记录时长。
  - **方法边界承认**：当前脚本仍运行在 Node/JavaScript 事件循环中，计时使用 `Date.now()` 而非更高精度时钟，因此结果应解释为“当前工程脚本与外部 API 约束共同作用下的系统表现”，而不是 TCP 层极限基准测试。
- 对 `LLM-as-a-Judge` 协议新增一小段明确说明：
  - Judge 模型为 `qwen-plus`
  - Temperature 设为 `0`
  - Prompt 分为 system/user 两部分
  - system prompt 要求仅输出 JSON，并返回 `coherence_score_1_5`、`persona_retention_score_1_5` 与 `rationale`
  - user prompt 提供最近上下文、候选输出和两个评分任务。
- 在不超出真实脚本的前提下，为 1-5 分尺度补一条概括性锚点说明，例如：
  - 低分对应明显事实冲突、剧情断裂或人设失真；
  - 高分对应因果连续、上下文承接自然且角色行为基本一致。

### 2. 可能联动的其他正文文件

#### 2.1 修改 `docs/thesis/03-research-methodology.md`

- 若 `3.5` 仍把 Baseline A 直接写成“全量历史拼接”，则需同步收束为与第 06 章一致的更专业口径。
- 重点不在于改变实验事实，而在于避免方法章与设置章在 Baseline A 的专业包装上冲突。

#### 2.2 修改 `docs/thesis/07-results-evaluation.md`

- 若 `07` 章在解读结果时仍将 Baseline A 写成“全量历史裸拼接”的稻草人版本，则需同步收束为“朴素最近窗口/静态截断式基线”。
- 需要特别核查 `RQ2` 段落与 `summary_notes` 风格是否冲突。

#### 2.3 修改 `logs/testing_results/summary_notes.md`

- 若其中仍保留过于直白的“自建实现”或 “Baseline A = 全量历史”口径，可按需最小同步，使其与论文主文一致。
- 这一步仅在确有明显冲突时执行；若摘要说明本身已经足够克制，则不必强行改动工件说明。

## Assumptions & Decisions

- 本轮计划以 `docs/thesis/06-testing.md` 为主修改文件；只有在检索到明确口径冲突时，才联动 `03-research-methodology.md`、`07-results-evaluation.md` 或 `summary_notes.md`。
- 自建压测脚本的辩护必须建立在真实实现之上，不能虚构 `worker_threads`、`performance.now()` 或专门的高精度计时框架。
- Baseline A 的包装以“更专业的文字解释”而非“改造已完成脚本实现”为原则，不能把当前 `contextLimit=999, ragLimit=0` 的事实改写成完全不同的算法。
- Judge 评估协议只能写真实存在的设置：`qwen-plus`、`temperature=0`、JSON 输出、两个评分字段与理由字段。
- Throughput 的免责声明应前置到指标定义层，而不仅留在执行细节层。

## Verification

1. 检查 `docs/thesis/06-testing.md`，确认 `6.4` 已新增对自建并发脚本的工程辩护，而不只是单句承认“没用 K6/JMeter/Artillery”。
2. 检查 `6.4`，确认正文没有虚构 `worker_threads` 或 `performance.now()`，并明确承认当前脚本的计时与事件循环边界。
3. 检查 `6.3`，确认 Baseline A 已从“全量历史裸拼接/无治理”收束为更专业的朴素截断或最近窗口口径。
4. 检查 `6.3` 的 Throughput 定义，确认已前置写明其主要受外部 API 配额与工程脚本组织方式约束。
5. 检查 `6.4`，确认 `qwen-plus` judge 的温度设置、JSON 输出约束与评分 Prompt 结构已有明确说明。
6. 检查 `6.4` 或附近段落，确认 1-5 分尺度已有概括性锚点解释，而不再是完全黑盒。
7. 若联动了 `03-research-methodology.md` 或 `07-results-evaluation.md`，确认 Baseline A 的口径与第 06 章保持一致。
8. 复读第 06 章与 `runConcurrency.ts`、`runAblation.ts` 的对应关系，确认论文叙述没有超出真实脚本实现边界。
