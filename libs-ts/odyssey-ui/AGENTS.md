# Odyssey UI Agent 协议

本文件补充仓库根 `AGENTS.md`，仅适用于 `@libs/odyssey-ui`。

## 架构边界

- `@base-ui/react` 是唯一 headless primitive 依赖，只允许在对应的组件适配文件中导入。
- 运行时组件只能从 `@libs/odyssey-ui` 导入；构建期主题配置与编译器从 `@libs/odyssey-ui/theme-tools` 导入，不得绕过包装层使用 Base UI primitive。
- 不直接 re-export Base UI 组件、命名空间或内部工具。公共导出必须具有 Odyssey 命名、默认行为和文档。
- 不引入 Tailwind、CVA、运行时 CSS-in-JS、Ant Design 或源码复制 registry。

## 组件契约

- 复合组件使用明确的命名部件；不要重新加入 `items`、`options`、`trigger` 等大而全的便捷 API。
- 每个可见部件必须输出稳定的 `data-od-slot`，状态使用 Base UI 的 `data-*`，变体使用 `data-variant`、`data-size`、`data-tone` 或 `data-orientation`。
- 每个公共部件必须支持适用的 `className`、`style`、ref 和原生属性透传。
- CSS Module 类名是私有实现，测试和业务样式不得依赖生成类名。
- 组件必须同时考虑键盘、屏幕阅读器、RTL、窄屏、coarse pointer 和 reduced motion。

## 成熟实现参考

- 修改公共组件的布局、状态、交互或 API 时，若本地 `third_party/shadcn-ui` 或 `third_party/ant-design` 存在对应实现，必须按问题需要进行对照。
- Base UI 是语义、状态与无障碍行为基线；shadcn/ui 用于参考组合性、布局弹性与视觉克制；Ant Design 用于参考 Token 分层、状态覆盖与复杂使用场景。
- `third_party/` 保持只读。不复制上游源码、Tailwind 类、CSS-in-JS 实现或不兼容 API；只将可验证的设计原则转换为 Odyssey 的组合式 API、CSS Modules 和 Token。
- 宽度敏感组件必须验证 flex/grid 收缩、窄容器、长文本、前后缀稳定、RTL、焦点环与浮层锚点宽度。
- 浮层组件必须验证顶层、Drawer/Dialog/AlertDialog 内嵌、连续嵌套、关闭后焦点恢复与 Provider portal 主题继承；业务侧不得通过任意增大 `z-index` 修补组件层级。
- 非平凡的公共行为如果与参考实现不同，必须在组件文档或迁移说明中记录差异与原因。

## 样式与 Token

- 组件样式使用 CSS Modules；主题值只能通过公开 `--od-*` Alias Token 或 Component Token 读取。
- 每个公共组件族使用 `components/Component/` 同名目录，并共置 `Component.tsx`、`Component.module.css`、`index.ts` 与相应测试。
- 组件只能导入自身目录中的 CSS Module；跨组件共享设计值使用 Token，允许少量结构声明重复，不使用跨文件 `composes` 或 shared control 样式。
- `--od-palette-*`、Seed 和 Map Token 不属于公共契约，组件不得直接使用。
- theme、density、preset 相互独立。移动端与桌面端不得实现成视觉 preset。
- preset 与 Token 默认值只能在 TypeScript 主题配置中维护；`tokens.css` 是生成产物，不得手工修改。
- Provider 只切换静态 preset、color scheme 与 density；不得重新加入运行时 preset registry、Seed、Token overrides 或 inline 主题派生。
- DOM 样式优先使用 CSS Modules 中的 `var(--od-*)` 或 `odysseyTokenVars`；`useOdysseyTokens` 只用于 Canvas、图表和必须接收实际值的第三方 JS API，不得用它生成普通 DOM 主题样式。
- JS Token contract 必须覆盖全部公开 Token，并与生成 CSS 及文档 manifest 同步校验；Hook 只读取最近 Provider 的最终 CSS 计算值，不在运行时重新派生 Token。
- 新增或删除公共 Token 时，同步类型和文档 manifest，运行 `pnpm tokens:generate`，并补充迁移说明。
- Component Token 只用于无法由 Alias Token 表达且确有跨主题定制需求的属性。

## 完成定义

修改公共组件前必须同步测试、Catalog、Demo、API 文档和迁移说明。完成后运行：

```bash
pnpm check
pnpm test:run
pnpm build
pnpm --filter @libs/odyssey-ui-docs build
```
