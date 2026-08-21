# Odyssey UI Agent 协议

本文件补充仓库根 `AGENTS.md`，仅适用于 `@libs/odyssey-ui`。

## 架构边界

- `@base-ui/react` 是唯一 headless primitive 依赖，只允许在对应的组件适配文件中导入。
- 公共调用方只能从 `@libs/odyssey-ui` 导入，不得绕过包装层使用 Base UI primitive。
- 不直接 re-export Base UI 组件、命名空间或内部工具。公共导出必须具有 Odyssey 命名、默认行为和文档。
- 不引入 Tailwind、CVA、运行时 CSS-in-JS、Ant Design 或源码复制 registry。

## 组件契约

- 复合组件使用明确的命名部件；不要重新加入 `items`、`options`、`trigger` 等大而全的便捷 API。
- 每个可见部件必须输出稳定的 `data-od-slot`，状态使用 Base UI 的 `data-*`，变体使用 `data-variant`、`data-size`、`data-tone` 或 `data-orientation`。
- 每个公共部件必须支持适用的 `className`、`style`、ref 和原生属性透传。
- CSS Module 类名是私有实现，测试和业务样式不得依赖生成类名。
- 组件必须同时考虑键盘、屏幕阅读器、RTL、窄屏、coarse pointer 和 reduced motion。

## 样式与 Token

- 组件样式使用 CSS Modules；主题值只能通过公开 `--od-*` Alias Token 或 Component Token 读取。
- `--od-palette-*`、Seed 和 Map Token 不属于公共契约，组件不得直接使用。
- theme、density、preset 相互独立。移动端与桌面端不得实现成视觉 preset。
- 新增或删除公共 Token 时，同步类型、`tokens.css`、文档 manifest 和迁移说明。
- Component Token 只用于无法由 Alias Token 表达且确有跨主题定制需求的属性。

## 完成定义

修改公共组件前必须同步测试、Catalog、Demo、API 文档和迁移说明。完成后运行：

```bash
pnpm check
pnpm test:run
pnpm build
pnpm --filter @libs/odyssey-ui-docs build
```
