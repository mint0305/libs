# @libs/docs

## 职责边界

提供 Markdown/MDX 文档运行时、导航解析、Vite plugin 和共享文档样式，不包含具体产品文档内容。

## 使用

文档站通过 `@libs/docs/headless`、`plugin` 或 `mdx-runtime` 等公开子入口使用。

## 验证

```bash
pnpm --filter @libs/docs check
pnpm --filter @libs/docs test:run
pnpm --filter @libs/docs build
```
