# 独立运行日志与结构化数据采集计划 (Isolated Session Logging Plan)

## 目标
满足用户“每次运行生成独立日志文件”的需求，并将“测试与结构分析”所需的数据（包括地图结构、详细性能指标）完整记录到日志中。

## 1. 核心变更：日志文件隔离 (Log Isolation)
*   **现状**: 所有日志追加写入同一个 `run_logs/game_metrics.jsonl` 文件。
*   **改进**: 后端 (`server.ts`) 根据前端传递的 `session_id` 动态创建文件名。
    *   新文件格式: `run_logs/session_{session_id}_{date}.jsonl`
    *   效果: 每次刷新页面或开始新游戏（生成新 Session ID）都会产生一个独立的日志文件，便于单独分析。

## 2. 数据增强：结构化分析数据 (Enhanced Metrics)
为了支持“结构分析”（特别是之前报告中提到的地图布局问题和上下文一致性），我们需要采集更多维度的数据：

*   **地图结构数据 (Map Structure)**:
    *   记录节点数量 (Node Count) 和连接数量 (Link Count)。
    *   记录当前节点的度 (Degree) 或深度，用于分析地图复杂度对布局算法的影响。
*   **上下文负载 (Context Load)**:
    *   在 API 请求日志中，明确记录 `system_instruction_length` 和 `history_message_count`，用于分析 Token 消耗与游戏进度的关系。

## 3. 实施步骤

### Task 1: 后端日志分离 (`server.ts`)
- [ ] 修改 `/api/log` 接口。
- [ ] 解析请求体中的 `session_id`。
- [ ] 如果是该 Session 的第一条日志，创建新文件 `run_logs/session_<id>.jsonl`。
- [ ] 后续日志追加到对应文件。

### Task 2: 前端数据增强 (`src/utils/metricsCollector.ts` & `App.tsx`)
- [ ] 在 `MetricsCollector` 中增加 `logMapStats(nodeCount, linkCount)` 方法。
- [ ] 在 `App.tsx` 的 `handleAction` 中，计算并记录 `nodes.length` 和 `links.length`。
- [ ] 在 `aiService.ts` 中，额外记录 `messages.length` (历史消息数)。

## 4. 预期结果
运行一次游戏后，`run_logs/` 文件夹下会出现如 `session_abc123_2024-03-08.jsonl` 的文件，内容包含：
- API 响应耗时与 Token 使用。
- 每一轮的 HP、章节变化。
- **新增**: 地图节点增长趋势（用于结构分析）。
