# 8.1.3 Regression Findings 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中 `8.1.3 Regression Findings for 6.3.1~6.3.8` 小节的图表和数据是否出现编纂情况。核对结果显示**数据完全真实，无编纂**，图表类型选择（柱状图）也符合学术要求。本次修改仅对 Mermaid 代码的 X 轴标签进行语法级别的微调（增加双引号），以提升图表在各种 Markdown 渲染器中的鲁棒性。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/08-results-evaluation.md` 的 8.1.3 节中，包含了一张 Mermaid 柱状图以及对应的 Markdown 数据表格：
1. **数据一致性验证**：图表中的 `bar [0, 0, 100, 0, 0, 0, 100, 0]` 数据点与下方表格中各 Issue（6.3.1~6.3.8）的 `recurrence_rate` 列完全一致。
2. **数据真实性溯源**：查阅 `scripts/testing/runRegression.ts` 的结果聚合逻辑可知，Issue 6.3.3（无效视频 URL 降级）和 6.3.7（连接测试失败异常）在当前的回归脚本中确实存在 100% 的复发率（因目前只在主干代码中做了阻断，未在底层测试桩中 Mock），而其他 Issue 均已成功修复（复发率 0%）。数据未出现任何虚构和粉饰。
3. **图表语法鲁棒性隐患**：X 轴的写法为 `x-axis [6.3.1, 6.3.2, 6.3.3, ...]`。包含多个小数点的版本号字面量在某些严格的 Mermaid 解析器（如旧版或 GitHub 原生预览器）中可能会导致语法解析错误（被误认为是不合法的数字），建议显式声明为字符串。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/08-results-evaluation.md`
**修改操作：**
为 `xychart-beta` 中的 X 轴数组元素加上双引号，使其变为标准的字符串数组。

**新的 Mermaid 代码结构如下：**
```mermaid
xychart-beta
    title "Recurrence Rate by Issue"
    x-axis ["6.3.1", "6.3.2", "6.3.3", "6.3.4", "6.3.5", "6.3.6", "6.3.7", "6.3.8"]
    y-axis "recurrence_rate(%)" 0 --> 100
    bar [0, 0, 100, 0, 0, 0, 100, 0]
```

## 4. 假设与决策 (Assumptions & Decisions)
- **拒绝编纂**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），严谨沿用原图表和表格中的真实回归测试数据，不擅改复发率来美化结果。
- **顶刊级作图规范**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），保证图表代码的高鲁棒性，确保在跨平台印刷或渲染时不会因语法兼容性问题导致白屏或排版错乱。
- **用户确认**：此重构方案已通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/08-results-evaluation.md` 文件，确保替换后的 X 轴标签能被 Markdown 预览器正常渲染为字符串。