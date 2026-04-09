# thesis/images 使用说明

## 用途
- 存放论文专用图片、流程图、架构图、实验图。

## 命名建议
- `fig-3-1-system-architecture.png`
- `fig-5-2-latency-comparison.png`

## 规则
- 文件名使用小写英文与连字符。
- 每张图在对应章节中注明来源与含义。

## Figure 1-1（问题空间图）素材要求
- 建议文件名：`fig-1-1-problem-space-comparison.png`
- 存放位置：`docs/thesis/images/fig-1-1-problem-space-comparison.png`
- 建议画布：16:9（如 1920×1080），白底，矢量导出优先（SVG/PNG）
- 建议内容：左侧“传统单模型对话链路”，右侧“What-if 多模态编排链路”，中间标出主要痛点（时延、失败恢复、可观测性、上下文膨胀）
- 章节引用：`docs/thesis/01-introduction.md` 中 1.1 或 1.5 首次引用并给出图注

## Figure 3-1（用户决策停留时间图）素材要求
- 文件名：`fig-4-1-user-decision-dwell-time.svg`
- 存放位置：`docs/thesis/images/fig-4-1-user-decision-dwell-time.svg`
- 数据口径：Section 3.2.2 已记录的 6 位参与者平均停留时间（45s、12s、30s、60s、50s、20s）
- 章节引用：`docs/thesis/03-research-methodology.md`
