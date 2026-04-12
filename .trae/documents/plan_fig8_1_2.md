# 8.1.2 Ablation Findings 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中 `8.1.2 Ablation Findings` 小节的图片是否出现编纂情况，并将其从不规范的 `flowchart LR`（流程图）替换为符合计算机顶刊论文标准的稳定柱状图（Bar Chart），以直观地呈现不同基线间的平均响应时间对比。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/08-results-evaluation.md` 的 8.1.2 节中，包含了一张 Mermaid 图表以及对应的 Markdown 数据表格：
1. **图表类型错用（学术性不足）**：当前使用了 `flowchart LR`（流程图）来展示 `Baseline A`, `Baseline B`, `Proposed` 的平均时延（mean_ms）。流程图主要用于表示系统架构、数据流向或状态转移，用它来表示柱状图的量化对比在计算机顶刊论文中是不规范的。
2. **数据一致性验证**：图表中的数值 `7251.03ms`, `5630.47ms`, `5857.70ms` 与下方表格中的 `mean_ms` 列完全一致，**不存在数据编纂（未捏造假数据）**，仅需重构视觉表达形式。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/08-results-evaluation.md`
**修改操作：**
将 `flowchart LR` 替换为 `xychart-beta` 的柱状图（`bar`）。这能更直观地体现出全量拼接（Baseline A）的高延迟，以及引入检索策略（Baseline B 和 Proposed）后的延迟下降。

**新的 Mermaid 代码结构如下：**
```mermaid
xychart-beta
    title "Mean Latency by Ablation Group"
    x-axis ["Baseline A", "Baseline B", "Proposed"]
    y-axis "mean_ms" 0 --> 8000
    bar [7251.03, 5630.47, 5857.70]
```

## 4. 假设与决策 (Assumptions & Decisions)
- **拒绝编纂**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），严谨沿用原表格中的真实平均时延数据（由 `runAblation.ts` 生成），不擅自修改任何数据点。
- **顶刊级作图规范**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），将性能数据的对比图规范为条形图（Bar Chart），消除用流程图表示数值对比的不专业感。
- **用户确认**：此重构方案已通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/08-results-evaluation.md` 文件，确保替换后的 `bar` 柱状图能在 Markdown 预览器中正常渲染。
- [ ] 确认图表中的数值与下方的 Markdown 表格严格一一对应，确保数据口径完全统一。