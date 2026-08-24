# Shared Libraries Workspace

Gomoku 主仓库使用的多语言共享库子仓库。

## 项目结构

- `libs-ts/`：TypeScript 配置、工具、UI、文档、国际化与 Copilot 包。
- `libs-go/`：Go core 与基础设施。
- `libs-java/`：Java/Kotlin 通用库。
- `libs-python/`：Python auth、cache、mail、notify、RBAC、web 与工具包。
- `libs-flutter/`：Flutter 设计系统、自适应布局与跨端交互组件。

## 使用

TypeScript workspace：

```bash
pnpm install
```

调用方必须使用包的公开入口，不得跨包引用 `src`。

## 验证

```bash
cd libs && node scripts/check-governance.mjs
cd libs && pnpm check:web
```

具体包和继承策略由 [`docs/governance/projects.json`](docs/governance/projects.json) 声明。
