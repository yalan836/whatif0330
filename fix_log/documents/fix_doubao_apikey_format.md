# 修复豆包 API Key 格式错误

## 错误分析 (Error Analysis)
报错信息 `AuthenticationError: The API key format is incorrect` 指出 API Key 格式不对。
常见原因：
1.  **空格/换行**: 复制时多复制了空格或换行符。
2.  **错误类型**: 填入了 Access Key (以 `AKLT` 或 `AKTP` 开头) 而不是 API Key (通常是 UUID 格式)。
3.  **DeepSeek 混淆**: 误用了 DeepSeek 的 `sk-` 开头的 Key（如果两个服务混用）。

## 解决方案 (Solution)
1.  **自动清理**: 在代码中自动去除 API Key 的首尾空格。
2.  **格式检查**: 如果检测到用户填入了 Access Key (AK)，提示用户更换为 API Key。
3.  **中文说明**: 向用户解释正确的 Key 格式（UUID，通常不带 `sk-` 前缀，除非是在特定兼容场景下生成的）。

## 实施步骤 (Implementation Steps)

### 1. 修改 `src/config/apiConfig.ts`
*   在 `getEffectiveApiKey` 中增加 `.trim()` 操作，确保获取到的 Key 没有多余空格。

### 2. 修改 `src/services/aiService.ts`
*   在 `testConnection` 和 `generateImage` 中增加对 Doubao Key 的简单格式校验。
*   如果发现 Key 以 `AKLT` 或 `AKTP` 开头，抛出明确的错误提示："您填入的是 Access Key，请使用 API Key (通常为 UUID 格式)"。

### 3. 用户验证
*   请用户重新点击 "Test & Continue"。
