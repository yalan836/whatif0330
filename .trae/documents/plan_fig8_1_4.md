# 8.1.4 Success Rate Funnel 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中 `8.1.4 Success Rate Funnel Across Evidence Layers` 小节的图表和数据是否出现编纂情况。核对确认**数据真实无编纂**，但原图表采用 `flowchart TB` 表达“漏斗（Funnel）”和递减百分比不符合计算机论文作图规范。计划将其替换为能够准确量化表达各层成功率的稳定柱状图（Bar Chart）。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/08-results-evaluation.md` 的 8.1.4 节中：
1. **数据一致性与真实性**：图表和表格展示的数据为并发层 `250/250 (100%)`、回归恢复层 `60/80 (75%)`、用户问卷层 `0/20 (0%)`。这些数据完全匹配我们执行 `scripts/testing` 工具链收集到的真实结果（并发总计250次全成功；回归8个Issue每个重复10次共80次，2个Issue完全失败即20次失败，60次成功；问卷初始化了20份模板尚未填写）。**无任何数据编纂与造假。**
2. **图表类型错用（学术性不足）**：当前使用的是 `flowchart TB`（自上而下的流程图）来强行模拟“漏斗”。在计算机科学与系统评估的顶刊中，如果要展现不同评价维度或不同证据层级的成功率对比，使用柱状图（Bar Chart）更为标准、直观，并且能避免 Mermaid 原生 `funnel` 图表不支持 `0%` 数据的渲染缺陷。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/08-results-evaluation.md`
**修改操作：**
将 `flowchart TB` 替换为 `xychart-beta` 的柱状图（`bar`），并以百分比为 Y 轴。通过三根直方柱高度的阶梯式下降，完美且严谨地体现出从“系统请求层”到“用户证据层”的成熟度折损与证据空白。

**新的 Mermaid 代码结构如下：**
```mermaid
xychart-beta
    title "Success Rate Across Evidence Layers"
    x-axis ["System Layer", "Reliability Layer", "User Layer"]
    y-axis "Success Rate (%)" 0 --> 100
    bar [100, 75, 0]
```

## 4. 假设与决策 (Assumptions & Decisions)
- **拒绝编纂**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），严守 100%、75%、0% 的客观测试结果，不因为 0% 不好看而擅自修饰或删除用户层节点。
- **顶刊级作图规范**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），废弃非量化的流程图形式，改用标准的定量柱状图，确保图表能够精确映射下方数据表格中的 `rate` 列。
- **用户确认**：此柱状图替代方案已通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/08-results-evaluation.md` 文件，确保替换后的 `bar` 柱状图能在 Markdown 预览器中正常渲染，并正确显示 0% 的数据柱（无柱体）。