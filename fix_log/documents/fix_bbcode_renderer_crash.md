# 修复 BBCode 渲染器空值崩溃问题计划

## 目标
修复 `BBCodeRenderer.tsx` 中因 `text` 为 `undefined` 或 `null` 导致的 `replace` 方法调用错误，从而解决第五轮交互白屏问题。同时增强 JSON 解析后的数据容错性。

## 分析
1.  **崩溃原因**：`BBCodeRenderer` 组件直接对传入的 `text` 属性调用 `.replace()` 方法。当 AI 返回的 JSON 中相关字段（如 `narrative`）缺失或为空时，`text` 变为 `undefined`，导致 `TypeError` 并触发 Error Boundary。
2.  **触发时机**：多发生在交互深入后（如第五轮），此时 AI 可能因 Token 限制或逻辑波动生成不完整的 JSON。
3.  **状态双发**：`game_interaction` 双次触发提示可能存在状态竞争，增加了空值传递的风险。

## 实施步骤

### 1. 修复 BBCodeRenderer 组件
**文件**: `src/components/BBCodeRenderer.tsx`
**操作**: 增加空值检查和类型安全转换。
**逻辑**:
```typescript
interface BBCodeRendererProps {
  text?: string | null; // Allow undefined/null in type definition
  className?: string;
}

export const BBCodeRenderer: React.FC<BBCodeRendererProps> = ({ text, className }) => {
  const renderContent = (content: string | undefined | null) => {
    // 1. Safety check
    if (!content) return "";
    
    // 2. Ensure string type
    let html = String(content)
      .replace(/<br\s*\/?>/gi, '\n')
      // ... existing replace logic ...
    
    // ... existing loop ...
    return <div ... />;
  };

  return renderContent(text);
};
```

### 2. 增强数据字段保底
**文件**: `src/App.tsx`
**操作**: 在 `handleAction` 解析 JSON 后，为关键字段（如 `narrative`）添加默认值。
**逻辑**:
```typescript
      const data = JSON.parse(cleanResponse);
      
      // Safety defaults for critical fields
      data.narrative = data.narrative || "（数据传输波动，场景描述缺失...）";
      data.options = data.options || [];
      // ...
```

### 3. 验证物理锁逻辑 (Review)
**文件**: `src/App.tsx`
**操作**: 检查 `isProcessingAction` 锁的使用，确保在 `await callAI` 期间 UI 是锁定的，防止重复提交。

## 验证
1.  手动修改代码传入 `undefined` 给 `BBCodeRenderer`，确认不再报错。
2.  运行游戏至第五轮，观察是否还会出现白屏。
