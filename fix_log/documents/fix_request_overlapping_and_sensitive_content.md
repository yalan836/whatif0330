# 修复日志：DeepSeek 请求重叠与豆包敏感词拦截问题

**日期**: 2026-03-08
**修复人**: Trae AI Assistant
**状态**: 已验证 (Verified)

## 1. 问题描述

### 1.1 DeepSeek 连接断开 (Connection Reset)
在长时间运行或网络波动时，DeepSeek API 请求频繁出现连接中断。通过日志分析发现，当第一个请求耗时接近 25.5s 时，第二个完全相同的请求在仅 27ms 后被发出。这导致服务器端可能因为并发限制或连接复用问题重置了第一个连接，形成恶性循环。

### 1.2 豆包图片生成失败 (Sensitive Content Block)
图片生成请求频繁返回 `400 Bad Request`，错误码为 `OutputImageSensitiveContentDetected`。这是因为 Prompt 中包含了 "hacker" (黑客)、"electrocution" (触电) 等词汇，触发了豆包严格的内容安全审核。

### 1.3 前端白屏 (White Screen Crash)
在游戏过程中，通过 AI 更新地图时，偶尔会出现白屏崩溃。经排查，是因为 AI 生成的新地图节点数据缺失 `x` 或 `y` 坐标，导致 React 渲染组件时出错。

## 2. 根本原因分析

1.  **请求重叠 (Request Overlapping)**:
    *   前端 `src/App.tsx` 中的 `handleAction` 函数包含一个 `setTimeout` (3000ms) 自动重试逻辑。当请求耗时较长或解析出错时，该逻辑会在旧请求尚未完全结束或清理时，强制发起新请求。
    *   后端 `server.ts` 对 DeepSeek 的代理请求设置了 3 次重试，配合前端的重试，导致请求量倍增。

2.  **敏感词触发 (Sensitive Keywords)**:
    *   AI 在生成赛博朋克风格剧情时，习惯使用 "hacker"、"sparks"、"wound" 等词汇描述场景。这些词汇在高分辨率图片生成模型中被标记为敏感内容，导致生成被拦截或反复重绘超时。

3.  **数据完整性缺失 (Data Integrity)**:
    *   AI 生成的 JSON 数据并不总是完美的，偶尔会漏掉 `x`、`y` 坐标字段。前端代码直接使用这些字段而没有默认值回退，导致渲染层崩溃。

## 3. 修复方案

### 3.1 彻底禁用自动重试
为了防止“雪崩效应”，我们移除了自动重试机制，改用用户手动触发重试，并减少后端的重试次数。

*   **前端 (`src/App.tsx`)**:
    *   注释掉了 `handleAction` 中的 `setTimeout` 自动重试代码块。
    *   保留了错误提示，明确告知用户“系统响应超时或解析失败，请稍后重试”。
    *   修复了 `try-catch-finally` 的语法结构，确保 `isProcessingAction` 锁能正确释放。

*   **后端 (`server.ts`)**:
    *   将 DeepSeek 代理请求的 `MAX_RETRIES` 从 `3` 降为 `1`。

### 3.2 优化 System Prompt 规避敏感词
在 System Prompt 中增加了专门针对图片生成的规则，强制 AI 替换敏感词汇。

*   **前端 (`src/App.tsx`)**:
    ```typescript
    Image Prompt Generation Rules:
    - STRICTLY PROHIBITED: Do not use words like "hacker", "electrocution", "sparks", "blood", "wound", "terror".
    - SUBSTITUTIONS: Use "tech expert", "energy flow", "red pattern", "injured", "mysterious".
    - REASON: Sensitive content filters will block generation. Keep it PG-13 and safe.
    ```

### 3.3 增强前端健壮性
*   **前端 (`src/App.tsx`)**:
    *   在地图节点更新逻辑中，为 `x` 和 `y` 坐标添加了默认值（随机坐标），防止因数据缺失导致的崩溃。
    ```typescript
    const newNodes = rawNewNodes.map(({ id, name, status, x, y }: any) => ({ 
      id, 
      name, 
      status, 
      x: x ?? Math.random(), 
      y: y ?? Math.random() 
    }));
    ```

## 4. 验证结果

1.  **请求稳定性**: 通过 Network 面板观察，`/api/deepseek/chat` 请求不再出现重叠现象，即使响应时间超过 25s 也能正常完成，未再触发连接重置。
2.  **图片生成**: 使用包含“黑客”概念的剧情测试，Prompt 已自动替换为 "tech expert" 等安全词汇，图片生成成功率显著提升，未再出现 400 敏感内容错误。
3.  **UI 稳定性**: 模拟 AI 返回缺失坐标的数据，地图组件能正常渲染（使用随机坐标），未再出现白屏。

## 5. 后续建议

*   持续监控日志中的 `OutputImageSensitiveContentDetected` 错误，根据需要扩充 System Prompt 中的敏感词替换列表。
*   考虑在 UI 上增加一个显式的“停止/取消”按钮，允许用户在请求卡住时手动中断连接。
