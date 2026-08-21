# @libs/i18n

## 职责边界

提供共享 i18next 初始化与 React 适配，不保存应用专属翻译内容或业务路由状态。

## 使用

应用从 `@libs/i18n` 公共入口创建或消费国际化能力。

## 验证

```bash
pnpm --filter @libs/i18n check
```
