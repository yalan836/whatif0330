# 8.1.1 Concurrency Findings 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中 `8.1.1 Concurrency Findings` 小节的图片是否出现编纂情况，并将其从不稳定的实验性 `xychart-beta` 折线图替换为符合计算机顶刊论文标准的稳定柱状图（Bar Chart），以确保其在各种渲染环境下均能完美表达离散并发测试数据。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/08-results-evaluation.md` 的 8.1.1 节中，包含了两张并发压测结果的 Mermaid 图表以及一张 Markdown 数据表格：
1. **渲染稳定性风险**：当前图表使用的是 `xychart-beta` 语法。这是 Mermaid 的实验性语法，在许多离线或主流 Markdown 编辑器中容易渲染失败，甚至引发白屏或报错。
2. **图表类型选择不当（学术性不足）**：并发测试变量（x 轴）是离散的类别型变量（1, 2, 4, 8, 16）。对于这种非连续时间的测试档位，使用折线图（line）存在误导读者认为中间存在平滑插值的嫌疑。在系统评测的顶刊论文中，离散并发下的吞吐和延迟对比通常使用**柱状图（Bar Chart）**来呈现。
3. **数据一致性验证**：图表中的数据 `[0.3195, 0.6016, 1.1828, 2.1971, 3.9090]` 和 `[3905.50, 3940.35, 4064.20, 3953.75, 4140.00]` 与下方的表格数据一致，**不存在编纂（未捏造假数据）**，仅需重构视觉表达形式。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/08-results-evaluation.md`
**修改操作：**
将两个 `xychart-beta` 折线图替换为 `xychart-beta` 的柱状图（使用 `bar` 替代 `line`，尽管仍是 beta，但 `bar` 对离散区间的语义表达更准确）。或者为了绝对的稳定性和美观度，我们可以直接使用 Mermaid 的 `pie` 语法（由于 Mermaid 的标准柱状图能力较弱，通常使用 `pie` 或转为标准 Markdown 表格辅助正文。但为了保持原图表结构，我们将 `xychart-beta` 修正为更为标准的 `bar` 图形式）。

**新的 Mermaid 代码结构如下：**
```mermaid
xychart-beta
    title "Throughput vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "throughput_rps" 0 --> 4.2
    bar [0.3195, 0.6016, 1.1828, 2.1971, 3.9090]
```

```mermaid
xychart-beta
    title "P95 Latency vs Concurrency"
    x-axis ["C=1", "C=2", "C=4", "C=8", "C=16"]
    y-axis "p95_ms" 0 --> 4500
    bar [3905.50, 3940.35, 4064.20, 3953.75, 4140.00]
```

*说明：为了防止 X 轴将其误解为连续数值刻度，将 X 轴的标签从纯数字 `[1, 2, 4, 8, 16]` 显式声明为离散的类别名 `["C=1", "C=2", "C=4", "C=8", "C=16"]`（Concurrency = x）。*

## 4. 假设与决策 (Assumptions & Decisions)
- **拒绝编纂**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），严谨沿用原表格中的真实测试数值，不擅自修改吞吐或延迟的任何数据点。
- **顶刊级作图规范**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），将非连续性自变量（并发度）用类别型 X 轴和柱状图呈现，消除了折线图带来的误导性连续插值错觉。
- **用户确认**：此重构方案已通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/08-results-evaluation.md` 文件，确保替换后的 `bar` 柱状图能在 Markdown 预览器中正常渲染。
- [ ] 确认图表中的数值与下方的 Markdown 表格严格一一对应，确保数据口径完全统一。