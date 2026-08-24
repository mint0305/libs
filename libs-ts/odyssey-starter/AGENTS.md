# Odyssey Starter Agent 协议

## 上下文

本包组合 Odyssey primitives 为 React 应用提供无业务语义的全局壳层。

## 约束

- 不依赖 `@libs/ui`、Ant Design、店掌 DTO、API Client 或业务权限码。
- 导航、用户和退出行为通过类型与回调注入。
- 主题、键盘、移动端 Drawer、长文本和退出失败必须有测试。
- 公共 API 变化同步 README 和消费方。

## 验证

```bash
pnpm --filter @libs/odyssey-starter check
pnpm --filter @libs/odyssey-starter test:run
```
