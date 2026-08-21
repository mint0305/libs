# Docs 约束

## 上下文

本包提供与 UI 框架解耦的文档模型、解析器和 React 文档运行时。

## 约束

- headless 数据模型不得依赖具体站点路由或产品文案。
- React 适配层只负责渲染与运行时组合，不反向污染核心类型。
- 新增公开能力时同步补充测试与 README 使用说明。

## 验证

```bash
pnpm --filter @libs/docs check
pnpm --filter @libs/docs test:run
```
