# 日志报错修复计划：Failed to fetch（稳定优先）

## Summary
- 目标：修复前端控制台中 `sendLog -> emit -> Logger.info -> patchedFetch` 链路的 `TypeError: Failed to fetch` 冒泡问题。
- 成功标准：
  - 业务请求成功/失败不再被日志上报异常污染；
  - 控制台不再出现该日志上报栈的未处理错误；
  - 保持现有结构化日志字段与追踪头行为不回退。
- 范围：仅处理该日志报错，不做日志重构、降采样或队列重试。

## Current State Analysis

### 1) 现象与报错链
- 现象：控制台持续出现 `TypeError: Failed to fetch`，栈定位到：
  - `src/utils/logger.ts` 的 `sendLog` / `emit` / `Logger.info`
  - `src/components/LoggingBootstrap.tsx` 的 `patchedFetch`
- 报错出现时机：业务请求完成后，日志上报环节触发。

### 2) 已探查到的实现形态
- `sendLog` 当前流程：`redactSensitive` -> `JSON.stringify` -> `sendBeacon` -> `fetch('/api/logs/interaction')`。
- `LoggingBootstrap` 已对多数日志调用使用 `void Logger.xxx(...)`。
- 现有代码虽有 `try/catch`，但仍存在异常在某些浏览器/网络状态下被感知为未处理的可能（时序与运行时实现差异）。

### 3) 相关文件（基于仓库事实）
- `src/utils/logger.ts`（核心发送函数与 emit 封装）
- `src/components/LoggingBootstrap.tsx`（请求拦截与日志触发点）
- `src/shared/logging.ts`（脱敏与字段定义，需保证兼容）

## Proposed Changes

### A. 强化 `sendLog` 的“绝不抛出”保证
- 文件：`src/utils/logger.ts`
- 改动：
  - 将 `sendLog` 改为**单出口静默**：任意异常路径均直接返回，不向调用方抛错。
  - 对 `JSON.stringify` 单独包裹保护，失败时降级为最小日志包（仅事件名、时间戳、级别）或直接跳过。
  - 对 `sendBeacon` 返回 `false` 或抛错统一回退到 `fetch`；`fetch` 失败也吞掉。
  - 禁止在日志发送路径使用 `console.error` 输出（避免二次噪音）。
- 目的：确保日志传输层永远不会影响主业务流。

### B. 收敛 `emit` 与对外 API 的异步语义
- 文件：`src/utils/logger.ts`
- 改动：
  - `emit` 保持内部捕获并返回已解决 Promise，不向上游传播异常。
  - `Logger.info/warn/error/logInteraction/logTest` 继续使用 fire-and-forget 语义（兼容当前调用方式）。
- 目的：彻底切断日志失败到业务调用栈的传播链。

### C. 校正 `LoggingBootstrap` 触发点的无阻塞调用
- 文件：`src/components/LoggingBootstrap.tsx`
- 改动：
  - 保持全部日志调用为 `void Logger.xxx(...)`；
  - 检查并清理任何可能 `await Logger.xxx(...)` 的路径。
- 目的：避免请求拦截器等待日志 Promise，减少时序耦合。

### D. 不触碰的范围
- 不改日志字段模型与后端入库结构；
- 不新增重试队列、降采样、限流策略；
- 不改业务 API 调用流程。

## Assumptions & Decisions
- 已确认决策：采用“稳定优先”。
- 已确认范围：仅修复该报错，不扩展其它日志能力。
- 假设：截图已同步，本轮不涉及文档图片更新。

## Verification Steps
- 静态验证：
  - `npm run lint` 通过（TypeScript 无报错）。
  - 编辑器诊断为空。
- 运行验证：
  1. 打开页面并触发多次网络请求（包括成功与失败路径）。
  2. 检查浏览器控制台不再出现该栈 `sendLog/emit/Logger.info/patchedFetch` 的 `Failed to fetch`。
  3. 验证业务请求行为不受影响（接口仍按原逻辑成功/失败）。
  4. 抽查日志接口仍可接收正常日志（`/api/logs/interaction`、`/api/logs/test`）。
