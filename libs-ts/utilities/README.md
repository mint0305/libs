# @libs/utilities

## 项目简介

框架无关的工具函数库，为工作空间内所有前端应用和 UI 库提供基础能力。涵盖 HTTP 客户端、字符串/数组/对象/日期/数字处理、路径解析、CSS 辅助、文件大小格式化、树结构操作、会话管理及 Kubernetes 相关工具函数，以及共享的类型与常量定义。

## 技术栈

| 技术 | 用途 |
|------|------|
| TypeScript | 开发语言 |
| Vite | 构建工具 |
| Vitest | 单元测试 |
| Biome | 代码检查与格式化 |
| axios | HTTP 客户端基础 |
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
  http/           # HTTP 客户端（基于 axios）
  string.ts       # 字符串工具
  array.ts        # 数组工具
  object.ts       # 对象工具
  date.ts         # 日期处理
  number.ts       # 数字格式化
  path.ts         # 路径解析
  css.ts          # CSS 辅助
  fileSize.ts     # 文件大小格式化
  tree.ts         # 树结构操作
  session.ts      # 会话管理
  k8s.ts          # Kubernetes 工具函数
  types/          # 共享类型定义
  constants/      # 共享常量
```

## 相关文档

- [工作空间规范](../../AGENTS.md)
