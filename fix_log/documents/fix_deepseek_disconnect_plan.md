# 解决 DeepSeek 请求超时与断联问题的修复计划

## 目标
根据用户提供的日志分析，解决 DeepSeek API 在游戏进行到第 3-4 轮时出现的断联问题。主要原因是**请求堆叠、超时设置不合理以及重复请求**。

## 问题分析 (Root Cause Analysis)
1.  **超时临界点**: DeepSeek 的响应时间随着上下文增加（Input Tokens 从 600 增至 3400+）显著变长（31s -> 44s）。如果前端 `fetch` 或代理设置了 30-45s 的超时，第 3 轮后的请求必然被中断。
2.  **并发瓶颈**: 图像生成 (Doubao, ~32s) 和文本生成 (DeepSeek, ~32s) 同时进行，占用了大量连接资源。
3.  **重复请求**: 日志显示同一毫秒内有两条完全一样的 `game_interaction`，说明前端防抖失效，导致双倍请求，加剧了后端压力和 Token 消耗。

## 修复方案 (Fix Plan)

### 1. 动态延长超时 (Dynamic Timeout)
*   **后端代理 (`server.ts`)**: 已经在之前的优化中将 DeepSeek 代理超时延长至 180s。
*   **前端调用 (`aiService.ts`)**: 确保前端 `fetch` 调用 `/api/deepseek/chat` 时，没有被默认的浏览器超时（通常 300s，但也可能更短）或自定义的短超时限制。我们将显式设置前端 fetch 的 signal 超时为 **180s**，与后端保持一致。

### 2. 优化上下文管理 (Context Optimization)
*   **现状**: `aiService.ts` 中虽然有 `recentMessages = messages.slice(-settings.contextLimit)`，但 input token 仍在快速增长。
*   **改进**:
    *   检查 `settings.contextLimit` 的默认值（目前是 15），考虑在 DeepSeek 模式下将其临时调低（如 8-10），或者引入更智能的 token 估算剪枝。
    *   **Action**: 在 `aiService.ts` 中，发送给 DeepSeek 的 `messages` 数组，除了 `system` prompt 外，严格限制最近的对话轮数（如最近 10 条）。

### 3. 串行化处理 (Serialization)
*   **现状**: `App.tsx` 中 `callAI` (文本) 和 `generateImage` (图片) 是并行触发的（`generateImage` 在 `callAI` 返回后触发，或者是同时？需检查代码）。
*   **改进**:
    *   检查 `App.tsx`，确认图片生成是在文本生成**成功返回并解析后**才发起的（异步）。
    *   从日志看 `doubao-image` 和 `deepseek-text` 时间戳接近，说明可能是同时发起或紧接着发起。为了稳定性，我们将确保图片生成是**完全异步**的，且不阻塞 UI 或后续文本请求。

### 4. 修复重复请求 (Fix Double Request)
*   **现状**: `handleAction` 可能被 React 的 `StrictMode` 触发两次，或者按钮没有正确禁用。
*   **改进**:
    *   在 `App.tsx` 中，检查 `handleAction` 的防抖逻辑。
    *   使用 `useRef` 增加一个 `isRequesting` 锁，防止在请求未完成时再次触发 `handleAction`。
    *   检查 `useEffect` 中是否有导致重复调用的逻辑。

## 执行步骤

### Task 1: 修复前端重复请求 (`App.tsx`)
- [ ] 引入 `useRef` 变量 `isProcessingAction` 作为请求锁，替代仅依赖 state 的 `isLoading`（state 更新有延迟）。
- [ ] 在 `handleAction` 开始时检查并设置锁，结束时释放。

### Task 2: 优化上下文与超时 (`aiService.ts`)
- [ ] 在 `callAI` 中，针对 DeepSeek，显式设置 `fetch` 的超时为 180s。
- [ ] 审查 `messages` 截断逻辑，确保不会发送过长的历史记录（限制为最近 10 条消息）。

### Task 3: 验证图片生成异步逻辑 (`App.tsx`)
- [ ] 确认 `generateImage` 调用没有阻塞主线程，且错误处理不会影响游戏主流程。

## 预期结果
- 游戏进行到第 5-10 轮时，DeepSeek 请求依然稳定，不会断联。
- 日志中不再出现重复的 `game_interaction` 记录。
- 响应时间虽然可能较长（40s+），但不会报错。
