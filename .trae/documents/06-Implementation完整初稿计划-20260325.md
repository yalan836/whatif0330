# 06 Implementation 完整初稿计划（/plan）

## 1. Summary
- 目标：完成 `docs/thesis/06-implementation.md` 的完整初稿，采用段落式学术写法，覆盖实现步骤、开发环境与工具、挑战与修复三部分。
- 交付深度：完整初稿（非骨架）。
- 证据策略：仅使用本项目真实发生过的问题与修复，不引入泛化或虚构案例。
- 插图策略：`1图1表`（实现流程图 + 环境配置表）。

## 2. Current State Analysis
- 当前文件 `docs/thesis/06-implementation.md` 仍为占位状态，仅有 6.1/6.2/6.3 标题与空行。
- 上游章节已具备可承接上下文：
  - `04-research-methodology.md` 已明确 Mixed Methods、用户测试、实验策略与复现口径。
  - `05-technical-design.md` 已完成段落式技术设计与图位布局，能为实现章提供“设计如何落地”的前提。
- 规范约束来自 `docs/thesis/tables/tab-functional-requirements.md`：
  - 06章必须包含：实现步骤、开发环境与工具、挑战与解决方案。
  - 需满足“可追溯、可复现、可核验”。

## 3. Assumptions & Decisions（已确认）
- 写作深度：完整初稿。
- 挑战来源：仅项目真实问题与真实修复路径。
- 图表形式：1图1表。
- 表达风格：段落式，不回退到清单式碎片描述。

## 4. Proposed Changes

### A. 文件：`docs/thesis/06-implementation.md`
- **6.1 Implementation Details（段落式）**
  - 写成“从配置到上线交互闭环”的工程落地叙述：
    - 模型配置输入与校验
    - 回合处理（文本先返、图像生成、视频异步）
    - 状态更新与日志落盘
    - 回顾拼接输出
  - 强调“设计章机制如何在代码中落地”。

- **6.2 Development Environment and Tools（段落 + 表格）**
  - 增加环境配置表（Figure 外的独立表）：系统、运行时、框架、关键依赖、日志/构建工具。
  - 段落解释环境选择理由与复现要求（版本一致性、配置口径一致性）。

- **6.3 Challenges Encountered and Applied Solutions（仅真实案例）**
  - 采用“挑战—现象—根因—修复—验证结果”段落结构，写入项目真实问题，例如：
    - 前端日志 `Failed to fetch` 与 sendBeacon/fetch 回退处理问题；
    - 章节/轮次停滞与状态推进逻辑修复；
    - 视频首帧错误与分镜错位修复；
    - 文档与实现不一致导致的评估偏差修正。
  - 每个案例给出可核验结果描述（修复后行为变化）。

- **图表接入（1图1表）**
  - 图：`Figure 6-1 Implementation Pipeline`（Mermaid 流程图，展示实现流水线）。
  - 表：`Table 6-1 Development Environment and Toolchain`（环境与工具表）。
  - 在正文首次出现处加入标准引用语句（如“如 Figure 6-1 所示…”）。

- **完成状态区**
  - 将三个勾选项改为完成状态，确保与正文内容一致。

### B. 可能联动（仅在必要时）
- 不新增其他章节内容。
- 不改动 04/05 已完成正文，仅在 06 内自洽闭环。

## 5. Verification Steps
- 结构校验：6.1/6.2/6.3 三节均为段落式且内容完整。
- 真实性校验：6.3 仅使用项目真实问题，不出现抽象虚构案例。
- 图表校验：包含 1 张流程图 + 1 张环境表，并具备正文引用。
- 复现性校验：环境版本、工具链、实现步骤可被他人复现。
- 诊断校验：完成后执行文档诊断，确保无格式异常。

## 6. Execution Checklist
- [ ] 重写 6.1 为完整实现细节段落
- [ ] 写入 6.2 环境与工具段落 + Table 6-1
- [ ] 写入 6.3 真实挑战与修复案例
- [ ] 插入 Figure 6-1 实现流程图并完成正文引用
- [ ] 更新完成状态并通过诊断校验

