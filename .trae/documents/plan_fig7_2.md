# Figure 7-2 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中的 `Figure 7-2. Coverage map linking research questions, hypotheses, metrics, and data sources.` 是否存在编纂情况，并将其底层的“数据源”部分调整为精确反映项目中真实存在的测试输出工件，以消除笼统表述带来的编纂风险。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/07-testing.md` 中，Figure 7-2 目前是一个 Mermaid 流程图，展示了从 RQ 到 Hypotheses，再到 Metrics 和 Data Source 的映射关系。
其中存在的问题：
- **数据源高度笼统（编纂倾向）**：图表最底部将所有 Metrics 统统指向了一个单一节点 `S["Data Source: logs + fix_log + replay"]`。在实际工程和第 8 章的结果分析中，H1、H2、H3 分别依赖不同的、具体的测试输出文件（如 `concurrency_results.csv`, `ablation_results.csv`, `regression_results.csv` 等）。这种大一统的表述缺乏顶刊要求的“证据可追溯性”。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/07-testing.md`
**修改操作：**
替换 `Figure 7-2` 的 Mermaid 绘图代码。保留上半部分（RQ -> H -> Metrics）的理论推导链路，将底部的通用数据源节点拆分为具体的真实工程产物（Artifacts），并分别建立映射。

**新的 Mermaid 代码结构如下：**
```mermaid
flowchart TD
    RQ1["RQ1: End-to-end closed loop stability"] --> H1["H1: Stable Multimodal Loop"]
    RQ2["RQ2: Reliability gain after fixes"] --> H2["H2: Failure Rate Reduction"]
    RQ3["RQ3: Context control under long interactions"] --> H3["H3: Context Drift Mitigation"]
    
    H1 --> M1["Metrics:<br>Success rate, Chapter continuity"]
    H2 --> M2["Metrics:<br>Failure recurrence, Recovery success"]
    H3 --> M3["Metrics:<br>Duration trend, Token growth"]
    
    subgraph Data_Sources ["Concrete Data Sources (Artifacts)"]
        S1["concurrency_results.csv<br>& Interaction Logs"]
        S2["regression_results.csv<br>& fix_log documents"]
        S3["ablation_results.csv<br>& unified_events.jsonl"]
    end
    
    M1 --> S1
    M2 --> S2
    M3 --> S3
```

## 4. 假设与决策 (Assumptions & Decisions)
- **绝对真实的数据溯源**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG 和 01KMMHJR391T87QFVZFSW5R4G3），将底层数据源精确对应到 `scripts/testing` 脚本生成的 `.csv` 和 `.jsonl` 真实文件。
- **顶刊的严谨性**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），使得每一个假设和指标都有对应的、特定的客观数据集支撑，而不是一个模糊的日志集合，提升研究的可信度。
- **用户确认**：该精细化底层数据源的方案已通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/07-testing.md` 文件，确保替换后的 Mermaid 图能在 Markdown 预览器中正常渲染，无语法错误。
- [ ] 确认正文（特别是 7.3 节关于指标口径的段落）与新图表的映射关系是否自洽。
