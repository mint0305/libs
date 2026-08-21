# @ai-copilot/react

## 职责边界

提供 Copilot core 的 React UI 与 hooks 适配；通用状态和协议继续留在 `@ai-copilot/core`。

## 使用

应用从 `@ai-copilot/react` 导入组件，并在应用 Provider 边界配置依赖。

## 验证

```bash
pnpm --filter @ai-copilot/react check
pnpm --filter @ai-copilot/react test:run
```
