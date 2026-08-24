# Odyssey UI Flutter Agent 协议

继承 `../../AGENTS.md` 与 `../../docs/standards/flutter.md`。

## 边界

共享 Flutter 主题、自适应布局与跨输入交互能力，消费方只能通过 `package:odyssey_ui/odyssey_ui.dart` 公开入口使用。

## 约束

- 只提供跨应用复用的 Flutter 主题、布局、组件和交互能力，不包含店掌业务模型、权限码、网络请求或路由状态。
- 自适应逻辑依据当前可用布局空间，不依据设备名称、操作系统或横竖屏。
- 优先组合 Flutter Material 3、Focus、Actions、Shortcuts 和 Semantics，不复制框架已有控件。
- 新增或修改公开 API 时同步 README、Gallery 和 widget test。

## 验证

```bash
flutter analyze
flutter test
```
