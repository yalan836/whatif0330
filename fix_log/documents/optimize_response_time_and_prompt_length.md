# 优化 DeepSeek 响应时间与图片 Prompt 长度计划

## 目标
解决因 DeepSeek 生成内容过长（超过 45 秒）导致的前端/代理超时问题，同时优化图片生成 Prompt 以减少耗时和敏感词风险。

## 分析
1.  **DeepSeek 超时**：日志显示 output token 高达 1655，耗时 48.6s。虽然代码已设置 120s 超时，但浏览器或中间代理（如 Nginx、Vercel、本地代理）可能在 30-45s 强制断开。
2.  **图片 Prompt 过长**：prompt_len 达到 524 字符，增加了豆包的处理时间和敏感词命中率。

## 实施步骤

### 1. 限制 System Prompt 输出长度
**文件**: `src/App.tsx`
**操作**: 在 `systemPrompt` 中添加强制性约束，限制 narrative 字段的字数。
**内容**:
```typescript
    // ... existing system prompt ...
    Task: Update story & map based on input.
    
    CRITICAL CONSTRAINT: 
    - Keep narrative CONCISE. Maximum 300 words.
    - JSON "narrative" field must be punchy and direct.
    - Do NOT generate long paragraphs. Speed is priority.

    Image Prompt Generation Rules:
    // ...
```

### 2. 截断图片生成 Prompt
**文件**: `src/services/aiService.ts`
**操作**: 在 `generateImage` 函数中，在发送请求前对 `prompt` 进行截断处理。
**逻辑**:
```typescript
export async function generateImage(settings: ApiSettings, prompt: string): Promise<string | null> {
  // ...
  // Truncate prompt to 200 chars to avoid timeout and sensitive filters
  const sanitizedPrompt = prompt.slice(0, 200).replace(/\n/g, ' ');
  // ... use sanitizedPrompt in fetch body ...
}
```

### 3. 确认超时配置 (Review Only)
**文件**: `server.ts`, `src/services/aiService.ts`
**操作**: 再次确认 DeepSeek 的 `fetch` 请求中 `AbortController` 的超时时间是否为 120000ms (120s)。(之前已设置为 120s，此处仅做确认，无需修改)。

### 4. 验证
1.  测试 DeepSeek 响应速度，观察 Token 数量是否减少。
2.  测试图片生成，确认 Prompt 被截断且生成正常。
