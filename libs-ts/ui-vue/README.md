# @libs/ui-vue3

## 项目简介

工作空间共享的 Vue 3 UI 组件库，基于 Element Plus 封装，提供与 `@libs/ui`（React 版）对称的 25 个组件，包括 Table、Form、Modal、Drawer、Upload、Tree 等，以及 Element Plus 统一导出。服务于工作空间内的 Vue 3 应用。

## 技术栈

| 技术 | 用途 |
|------|------|
| TypeScript + Vue 3.5+ | 组件开发 |
| Element Plus | UI 基础框架 |
| Vite | 构建工具 |
| Vitest | 单元测试 |
| vue-tsc | Vue 类型检查 |
| Biome | 代码检查与格式化 |
| pnpm | 依赖管理 |

## 快速开始

```bash
# 安装依赖
pnpm install

# 构建
pnpm build

# 运行测试
pnpm test:run

# 代码检查
pnpm lint
```

## 目录结构

```text
src/
  Table/          # 数据表格
  Form/           # 表单
  Modal/          # 模态框
  Drawer/         # 抽屉
  Upload/         # 文件上传
  Tree/           # 树组件
  Layout/         # 布局组件
  Theme/          # 主题系统
  element-plus.ts # Element Plus 统一导出
```

## 架构说明

- 组件 API 与 `@libs/ui`（React 版）保持对称设计，使业务逻辑在 React/Vue 间的迁移成本最小化。
- 通过 `./element-plus` 导出 Element Plus 原始组件，消费方可统一引入。

## 相关文档

- [工作空间规范](../../AGENTS.md)
