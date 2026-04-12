# 自动生成运行日志与数据采集计划 (Auto-Logging Implementation Plan)

## 目标
实现一个自动化的数据采集与日志记录系统，在每次游戏运行时收集关键性能指标和交互数据，并将其持久化保存到本地文件中。这些数据将直接服务于后续的“测试报告”和“结果分析”。

## 1. 核心数据采集点 (Data Collection Points)
我们需要从前端 (`src/`) 和后端 (`server.ts`) 收集以下维度的数据：

*   **API 性能数据 (Performance Metrics)**
    *   文本生成耗时 (Gemini/DeepSeek)
    *   图像生成耗时 (Doubao)
    *   输入 Token 数 (Input Tokens)
    *   输出 Token 数 (Output Tokens)
    *   JSON 解析状态 (Success/Fail)
*   **游戏交互数据 (Gameplay Metrics)**
    *   当前章节 (Chapter)
    *   HP 变化 (Status Change)
    *   规则违规次数 (Violations)
    *   世界观设定 (World Setting)
    *   是否触发 Glitch 特效
*   **系统错误 (System Errors)**
    *   网络超时 (Timeout)
    *   API 错误码 (4xx/5xx)
    *   自动重连触发次数

## 2. 实施方案 (Implementation Details)

### 2.1 后端日志服务 (`server.ts`)
由于前端无法直接写入本地文件，我们需要在 Express 后端增加一个 `/api/log` 接口，负责接收前端发送的日志数据并写入文件。

*   **新增 API**: `POST /api/log`
*   **文件存储**:
    *   目录: `run_logs/` (项目根目录下)
    *   文件名格式: `session_{timestamp}_{uuid}.json` (每次会话一个文件) 或 `run_log_{date}.jsonl` (追加模式)。
    *   **选择方案**: 采用 **追加模式 (Append-only)** 的 JSONL 格式 `run_logs/game_metrics.jsonl`，方便后续脚本分析。

### 2.2 前端日志中间件 (`src/utils/metricsCollector.ts`)
创建一个新的工具类 `MetricsCollector`，用于在内存中缓冲日志并在关键节点发送给后端。

*   **功能**:
    *   `logApiCall(endpoint, duration, tokens, status)`: 记录 API 调用。
    *   `logGameState(chapter, hp, violations)`: 记录游戏状态快照。
    *   `flush()`: 将缓冲区数据发送到 `/api/log`。
*   **集成点**:
    *   在 `aiService.ts` 的 `callAI` 和 `generateImage` 方法中注入打点逻辑。
    *   在 `App.tsx` 的 `handleAction` 中注入状态记录逻辑。

### 2.3 数据结构示例
```json
{
  "timestamp": 1715421234567,
  "session_id": "uuid-v4",
  "type": "api_performance",
  "data": {
    "model": "gemini-1.5-flash",
    "duration_ms": 2450,
    "success": true
  }
}
```

## 3. 执行步骤 (Step-by-Step)

1.  **创建日志目录**: 在根目录创建 `run_logs/` 并在 `.gitignore` 中排除它。
2.  **后端实现**:
    *   修改 `server.ts`，引入 `fs` 模块。
    *   添加 `/api/log` 路由处理函数。
3.  **前端实现**:
    *   创建 `src/utils/metricsCollector.ts`。
    *   在 `src/services/aiService.ts` 中引入并埋点。
    *   在 `src/App.tsx` 中引入并埋点。
4.  **验证**:
    *   运行游戏，执行几次操作。
    *   检查 `run_logs/` 下是否有新文件生成且内容正确。

## 4. 后续价值
拥有这些日志后，我们可以编写一个简单的脚本（如 `analyze_logs.ts`），一键生成包含“平均响应时间”、“成功率”、“用户存活轮数”等图表数据的 Markdown 报告，直接用于更新 `TEST_REPORT.md`。
