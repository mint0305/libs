# Copilot React 约束

## 上下文

本包是 `copilot-core` 的 React 适配层，负责 hooks、provider 与 UI 集成。

## 约束

- 业务协议和状态机优先下沉到 `copilot-core`。
- 对外 API 使用公开包入口，不跨包引用 `src`。
- React 生命周期资源必须在卸载时清理。

## 验证

```bash
pnpm --filter @ai-copilot/react check
```
