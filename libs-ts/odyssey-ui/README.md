# Odyssey UI

面向个人产品、内容站和轻量工具站的 React UI 组件库。

```tsx
import { Button, OdysseyProvider } from "@libs/odyssey-ui";
import "@libs/odyssey-ui/styles.css";

<OdysseyProvider theme="system" density="comfortable">
  <Button variant="solid">开始探索</Button>
</OdysseyProvider>;
```

v0.3 使用 OKLCH 语义 Token，并提供 balanced、soft、sharp 三套视觉预设。主题应覆盖 `--od-primary` / `--od-primary-foreground` 等公开配对，不要依赖内部 `--od-palette-*` 色阶。组件应放在 `OdysseyProvider` 内；浮层会自动渲染到对应 Provider 的 Portal 容器，从而继承嵌套主题、密度、预设与类型化 Token 覆盖。

完整指南与交互示例位于 `@libs/odyssey-ui-docs`。
