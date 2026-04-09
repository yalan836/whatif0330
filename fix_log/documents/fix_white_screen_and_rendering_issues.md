# 解决第五轮交互白屏及渲染优化计划

## 目标
修复游戏进行到第五轮时出现的白屏问题，增强系统的容错能力，防止因 AI 返回数据格式错误或渲染冲突导致应用崩溃。

## 分析
根据用户反馈和日志分析，DeepSeek 和豆包 API 均成功返回，但前端出现白屏。主要原因可能包括：
1.  **JSON 解析失败**：AI 返回的 JSON 数据可能不完整或格式错误，导致 `JSON.parse` 抛出异常。
2.  **状态更新冲突**：`game_interaction` 日志显示重复触发，可能导致 React 状态更新冲突。
3.  **渲染错误**：缺乏全局错误边界 (Error Boundary)，导致局部组件错误引发整个应用崩溃。

## 实施步骤

### 1. 增强 JSON 解析健壮性
**文件**: `src/App.tsx`
**操作**: 在 `handleAction` 函数中，对 AI 返回数据的解析逻辑添加更严格的 `try-catch` 保护，并记录原始响应以便调试。
**逻辑**:
```typescript
    try {
      // Pre-process response to handle potential markdown code blocks
      const cleanResponse = response.replace(/```json|```/g, '').trim();
      const data = JSON.parse(cleanResponse);
      // ... existing logic ...
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.log("Raw AI Response:", response); // Log raw response for debugging
      // Add notification instead of crashing
      addNotification("系统数据解析异常，请重试。", "system");
      throw new Error("Invalid JSON format from AI"); // Re-throw to be caught by outer catch
    }
```

### 2. 添加 React 错误边界 (Error Boundary)
**文件**: `src/components/ErrorBoundary.tsx` (新建)
**操作**: 创建一个全局错误边界组件，捕获渲染期间的错误，防止白屏。
**内容**:
```typescript
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#1a0f0a] text-[#d4b595] flex flex-col items-center justify-center p-8 text-center">
          <h1 className="text-3xl font-bold mb-4 text-red-500">系统遇到致命错误</h1>
          <p className="mb-6">神经连接已断开。请尝试刷新页面重新连接。</p>
          <pre className="bg-black/50 p-4 rounded text-left text-xs text-red-300 overflow-auto max-w-2xl">
            {this.state.error?.toString()}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-[#d4b595]/20 hover:bg-[#d4b595]/40 rounded transition-all"
          >
            重新初始化
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

**文件**: `src/main.tsx`
**操作**: 在应用根组件外包裹 `ErrorBoundary`。

### 3. 修复重复触发问题
**文件**: `src/App.tsx`
**操作**: 再次检查 `handleAction` 的调用点，确保没有在 `useEffect` 或其他地方意外调用。确认 `isProcessingAction` 锁逻辑正确。
*(注：之前的修复已经加强了锁逻辑，此次重点检查是否有其他副作用)*

### 4. 记录渲染错误日志
**文件**: `src/utils/metricsCollector.ts`
**操作**: 添加 `logRenderError` 方法，用于上报前端渲染错误。
**文件**: `src/components/ErrorBoundary.tsx`
**操作**: 在 `componentDidCatch` 中调用 `metrics.logRenderError`。

## 验证
1.  模拟 AI 返回错误 JSON，确认触发错误提示而非白屏。
2.  模拟组件渲染错误，确认显示错误边界界面。
3.  检查日志，确认 `render_error` 类型日志能正确记录。
