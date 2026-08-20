# @libs/starter

## 项目简介

最小化的前端应用脚手架，为新应用提供标准化的启动骨架。包含 TanStack Router 路由配置、QueryClient 工厂、菜单树构建和全局 Provider 组装。零业务逻辑——纯基础设施层，消费方应用在此基础上叠加自身功能。

## 技术栈

| 技术 | 用途 |
|------|------|
| TypeScript + React 19 | 开发语言 |
| TanStack Router | 文件路由 |
| TanStack React Query | 数据请求 |
| Vite | 构建工具 |
| Vitest | 单元测试 |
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

## 相关文档

- [工作空间规范](../../AGENTS.md)
