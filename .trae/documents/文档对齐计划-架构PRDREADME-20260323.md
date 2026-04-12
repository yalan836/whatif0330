# 文档对齐计划：ARCHITECTURE / PRD / README 与当前实现同步

## Summary
- 目标：检查并更新 `ARCHITECTURE.md`、`PRD.md`、`README.md`，确保与当前代码行为完全一致。
- 范围：仅文档修订，不改业务代码。
- 成功标准：三份文档对“章节轮数规则、视频首帧来源、日志字段与链路”描述与当前实现一致。

## Current State Analysis

### 已核对的代码事实
- 章节与轮数：在 `useGameActions.ts` 中由本地状态推进（每轮 +1，4 轮进下一章），并带章节上限判定。
- 分镜编号：开局导引分镜为 `chapter: 0, step: 0`；行动分镜使用当前轮次编号。
- 视频触发：行动后先生成当轮图片，再把该轮图片作为视频首帧传给 `generateVideo`。
- 日志链路：前端请求头已注入 `x-trace-id/x-request-id/x-session-id/x-user-id`；后端日志 ingestion 含 `sessionId/userId`。
- `/api/log`：已改为结构化日志入口（支持 `level/event/message/details`）。

### 文档与实现的主要不一致
- `ARCHITECTURE.md`：
  - 日志请求头描述仍缺 `x-user-id`。
  - 核心链路未明确“视频首帧来自当轮图片（先图后视频）”。
  - 章节轮数规则与 `chapter 0` 导引分镜规则未明确写出。
- `PRD.md`：
  - 交互主流程对“每章 4 轮、超过自选章节即结束”缺少明确规则。
  - 多模态流程未强调“当轮图片作为当轮视频首帧”。
  - 日志条目里请求头仅写到 `x-session-id`，缺 `x-user-id`。
- `README.md`：
  - 日志关键追踪字段未包含 `sessionId/userId`。
  - 使用说明未明确章节/轮数规则与导引分镜 `ch0` 行为。
  - 视频流程未清晰写“先图后视频、视频首帧来源于当轮图像”。

## Proposed Changes

### 1) 更新 ARCHITECTURE.md
- **改什么**
  - 在“核心请求链路”补充：行动回合内先生成图片，再以该图片发起视频。
  - 在“日志与可观测性”补充 `x-user-id` 请求头与 `sessionId/userId` 端到端追踪。
  - 新增“章节推进规则”小节：`ch0` 导引 + 每章 4 轮 + 超章节结束。
- **为什么**
  - 避免架构文档与当前关键时序（先图后视频）不一致，减少排障误判。
- **怎么做**
  - 仅修正文案和流程图说明，不改现有章节结构与截图引用。

### 2) 更新 PRD.md
- **改什么**
  - 在“核心玩法/系统流程”明确章节轮数规则与结束条件。
  - 在“多模态生成”补充“视频首帧来源=当轮图片”。
  - 在“日志与可观测性”补充 `x-user-id` 与 `sessionId/userId` 落盘事实。
- **为什么**
  - PRD 需要可验收的行为描述，当前缺少对本轮关键规则的定义。
- **怎么做**
  - 保留原有结构，补充可验证条目与验收语句。

### 3) 更新 README.md
- **改什么**
  - 在功能说明补充“导引分镜 ch0 + 每章 4 轮”。
  - 在视频能力说明补充“每轮图片作为该轮视频首帧（先图后视频）”。
  - 在日志章节补充 `sessionId/userId` 关键字段。
- **为什么**
  - README 是外部读者与测试同学的第一入口，必须反映真实行为。
- **怎么做**
  - 以最小文字改动完成，不扩展无关内容。

## Assumptions & Decisions
- 决策：本轮只做文档对齐，不新增代码改造。
- 决策：保持现有截图路径与图片资源不变（已同步）。
- 假设：当前代码行为以 `src/hooks/useGameActions.ts`、日志相关路由与工具为准。

## Verification Steps
- 逐文档一致性检查
  - `ARCHITECTURE.md` 是否包含：`x-user-id`、先图后视频、4 轮一章、`ch0` 导引。
  - `PRD.md` 是否包含：章节轮数规则、视频首帧来源、完整日志追踪字段。
  - `README.md` 是否包含：用户可理解的相同行为说明。
- 交叉核对代码
  - 与 `useGameActions.ts` 的章节推进与视频时序一致。
  - 与 `LoggingBootstrap.tsx`、`src/utils/logger.ts`、`app/api/logs/*` 的日志字段一致。
