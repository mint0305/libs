# Odyssey UI for Flutter

Material 3 设计系统与自适应应用组件。组件只根据当前可用布局空间决策，不判断设备型号或横竖屏。

## 使用

```dart
MaterialApp(
  theme: OdysseyThemeData.light(),
  darkTheme: OdysseyThemeData.dark(),
  home: OdysseyAdaptiveScaffold(
    destinations: destinations,
    selectedIndex: selected,
    onDestinationSelected: onSelected,
    body: body,
  ),
);
```

默认导航断点：compact `<600`、medium `600–839`、expanded `840–1199`、large `1200–1599`、extraLarge `>=1600`。

## 代码结构

```text
lib/src/
├── adaptive/       # Scaffold、导航、弹层、工具栏、设置与主从布局
├── interaction/    # 键盘、焦点、快捷键与上下文菜单
├── layout/         # 布局断点和窗口尺寸分类
└── theme/          # 主题、Design Token 与 BuildContext 扩展
```

`adaptive.dart`、`interaction.dart` 和 `theme.dart` 仅作为稳定的公共导出入口；新增实现按职责放入对应目录。

## 职责边界

- 不包含业务模型、权限码、网络请求和路由状态。
- 不依赖已停止维护的 `flutter_adaptive_scaffold`。
- 颜色与字体沿用 Flutter `ColorScheme` 和 `TextTheme`，额外 token 通过 `ThemeExtension` 提供。

## 验证

从店掌仓库根目录统一解析 workspace 依赖：

```bash
dart pub get
flutter analyze libs/libs-flutter/odyssey_ui
flutter test libs/libs-flutter/odyssey_ui
```
