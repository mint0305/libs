# Flutter 共享库规范

- 共享 UI 包使用 Flutter package；只有完全不依赖 Flutter SDK 的逻辑才建立纯 Dart package。
- Flutter package 通过仓库根 Dart workspace 解析；不要在成员包中恢复独立 lockfile 或 path dependency。
- 自适应布局依据当前可用空间，不依据设备型号、操作系统或屏幕方向。
- 优先组合 Flutter Material 3、Focus、Actions、Shortcuts 与 Semantics。
- 公共包不得包含具体应用的业务模型、权限码、网络请求或路由状态。
- 公开 API 变化同步 README、示例与 widget test，并运行 `flutter analyze` 和 `flutter test`。
- 公共入口使用 barrel 文件导出；实现按 `adaptive/`、`theme/`、`interaction/`、`layout/` 分层，避免把不相关组件堆叠在单文件中。
