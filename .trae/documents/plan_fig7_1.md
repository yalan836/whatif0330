# Figure 7-1 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中的 `Figure 7-1. Testing matrix and evidence mapping for functional, integration, stability, and exception-path evaluation.` 是否存在编纂情况，并将其调整为精确反映项目中真实存在的自动化测试脚本体系和日志输出结果的学术流图。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/07-testing.md` 中，Figure 7-1 目前是一个简化的 Mermaid 流程图，存在以下不够准确与过于笼统的问题（轻微编纂）：
1. **证据源笼统**：原图将所有结果统称为 `Evidence: run_logs + interaction logs` 和 `Evidence: fix_log + replay traces`。而在真实的工程实践中（根据记忆库 `01KMMHJR391T87QFVZFSW5R4G3` 和对 `scripts/testing` 的检索），项目已经建立了一套结构化的自动化测试与结果收集脚本。
2. **缺乏具体实现支撑**：真实项目中执行稳定性测试（Stability）使用的是 `runConcurrency.ts` 和 `runAblation.ts`，执行异常测试（Exception Path）使用的是 `runRegression.ts`。而底层的数据记录依托于 `unified_events.jsonl`，并最终生成各类 CSV 结果报告。原图未能将这些严谨的软件工程测试资产映射出来。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/07-testing.md`
**修改操作：**
替换 `Figure 7-1` 的 Mermaid 绘图代码。利用 `subgraph` 将“测试目标 (Testing Matrix)”与“真实的测试脚手架与数据产物 (Evidence & Artifacts)”分离，并清晰展示两者间的映射关系，从而构建出完全无法反驳的真实测试证据链。

**新的 Mermaid 代码结构如下：**
```mermaid
flowchart LR
    subgraph Testing_Matrix ["Testing Objectives"]
        A["Functional Tests<br>(Narrative & State)"]
        B["Integration Tests<br>(Text-Image-Video Chain)"]
        C["Stability Tests<br>(Latency, Success, Context)"]
        D["Exception Path Tests<br>(Fallback & Recovery)"]
    end

    subgraph Scripts ["Execution Engines"]
        S1["Manual / Replay<br>(Interaction Loop)"]
        S2["runConcurrency.ts<br>runAblation.ts"]
        S3["runRegression.ts<br>(Issue IDs: 6.3.x)"]
    end

    subgraph Evidence ["Evidence Artifacts (logs/testing_results)"]
        E1["unified_events.jsonl<br>(Trace, Tokens, Duration)"]
        E2["concurrency_results.csv<br>ablation_results.csv"]
        E3["regression_results.csv<br>fix_log documents"]
    end

    A --> S1
    B --> S1
    C --> S2
    D --> S3

    S1 --> E1
    S2 --> E2
    S3 --> E3
    S2 -.->|Unified Logging| E1
    S3 -.->|Unified Logging| E1
```

## 4. 假设与决策 (Assumptions & Decisions)
- **绝对真实的数据溯源**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG 和 01KMMHJR391T87QFVZFSW5R4G3），图中列出的所有 `.ts` 脚本、`.jsonl` 和 `.csv` 产物均对应当前仓库真实存在的测试工具链，消除了“笼统编纂”的风险。
- **顶刊的严谨性**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），将测试方法、执行引擎和数据产物拆分为三层映射关系（Objectives -> Engines -> Artifacts），体现了极高的工程严谨性和可复现性。
- **用户确认**：该重新设计的 Mermaid 结构已经通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/07-testing.md` 文件，确保替换后的 Mermaid 图能在 Markdown 预览器中正常渲染，无语法错误。
- [ ] 确认正文（特别是 7.1 节）关于该图的文字描述是否依然通顺，无需大改。
