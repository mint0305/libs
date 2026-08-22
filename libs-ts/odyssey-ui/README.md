# Odyssey UI

面向个人产品、内容站和轻量工具站的 React UI 组件库。

```tsx
import { Button, OdysseyProvider } from "@libs/odyssey-ui";
import "@libs/odyssey-ui/styles.css";

<OdysseyProvider colorScheme="system" density="comfortable">
  <Button variant="solid">开始探索</Button>
</OdysseyProvider>;
```

v0.6 使用 Seed → Semantic → Component Token 在构建期派生主题。内置 `default`、`shadcn`、`ant-design`、`material-ui`，同时允许应用编译任意数量的品牌 preset，并提供 Alert、Badge、Spinner、EmptyState、Slider、Drawer 与 AlertDialog 等反馈和任务流组件。

```tsx
import { compileOdysseyPresetCss, defineOdysseyPresets, odysseyInteractionRecipes } from "@libs/odyssey-ui/theme-tools";

const presets = defineOdysseyPresets({
  brand: {
    interactions: odysseyInteractionRecipes.material,
    seed: { colors: { primary: "oklch(0.48 0.14 160)" }, geometry: { radius: 10 } },
  },
});

const css = compileOdysseyPresetCss(presets); // 构建期写入 odyssey-presets.css
```

加载生成的 CSS 后，通过 `<OdysseyProvider preset="brand">` 切换。解析器会在构建期从 primary 派生 hover、active、ring 与暗色状态；浮层会自动继承对应 Provider 的静态主题。

所有 preset 都在 TypeScript 中定义并生成静态 CSS。交互配方是不透明的完整策略，业务组件不能直接指定 Wave 或 Ripple。Provider 不接收 preset registry、Seed 或 Token overrides，也不会在浏览器中派生主题。

完整指南与交互示例位于 `@libs/odyssey-ui-docs`。
