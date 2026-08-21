# Copilot Core 约束

## 上下文

本包定义 Copilot 的框架无关状态、协议和服务能力。

## 约束

- 不引入 React、DOM 或具体 UI 库依赖。
- 公共协议变更必须考虑 `copilot-react` 消费方的兼容性。
- 网络与存储能力通过可替换接口暴露。

## 验证

```bash
pnpm --filter @ai-copilot/core check
```
