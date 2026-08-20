# @libs/ui

## 项目简介

工作空间共享的 React UI 组件库，基于 Ant Design 6 封装，提供 Table、Form、Modal、Drawer、Upload、DatePicker、Menu、PageContainer、Tree 等 28 个业务级组件，以及布局原语、主题系统和 Antd 统一导出。所有前端 React 应用均依赖本库构建 UI。

## 技术栈

| 技术 | 用途 |
|------|------|
| TypeScript + React 19 | 组件开发 |
| Ant Design 6 | UI 基础框架 |
| styled-components | 样式方案 |
| Vite | 构建工具 |
| Vitest | 单元测试 |
| Biome | 代码检查与格式化 |
| React Compiler | 自动性能优化 |
| @dnd-kit | 拖拽交互 |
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
  adapters/       # 适配器层：内部 API 转换（唯一直接依赖 antd 的模块）
    index.ts      #   只暴露有业务意义的 adapter 组件
    ModalAdapter.tsx
    DrawerAdapter.tsx
    FormAdapter.tsx
    TableAdapter.tsx
    ConfirmAdapter.ts
    ButtonAdapter.ts
    SpaceAdapter.ts
    TagAdapter.ts
    MenuAdapter.ts
    DropdownAdapter.ts
    TreeAdapter.ts
    LayoutAdapter.ts
    ConfigProviderAdapter.ts
    ResultAdapter.ts
    DisplayAdapter.ts     # Alert/Badge/Card 等展示组件
    NavigationAdapter.ts  # Breadcrumb/Steps/Tabs 等导航组件
    MiscAdapter.ts        # App/Avatar/FloatButton
    StaticApiAdapter.ts   # message/notification/theme/useApp
    InputAdapter.ts       # 所有表单输入组件
    AntdTypes.ts          # 类型导出
  Table/          # 数据表格（wrapper）
  Form/           # 表单（wrapper）
  Input/          # 输入组件（wrapper）
  PageContainer/  # 页面容器（wrapper）
  StatusPage/     # 状态页（wrapper）
  # 以下为单个 wrapper 文件
  Modal.tsx
  Drawer.tsx
  Button.tsx
  Space.tsx
  Tag.tsx
  Menu.tsx
  Dropdown.tsx
  Tree.tsx
  Layout.tsx
  ConfigProvider.tsx
  Text.tsx
  StaticApi.ts
  Alert.tsx
  Badge.tsx
  Breadcrumb.tsx
  Card.tsx
  Collapse.tsx
  Descriptions.tsx
  Divider.tsx
  Empty.tsx
  Flex.tsx
  FloatButton.tsx
  Image.tsx
  List.tsx
  Popconfirm.tsx
  Progress.tsx
  Segmented.tsx
  Skeleton.tsx
  Slider.tsx
  Spin.tsx
  Statistic.tsx
  Steps.tsx
  Tabs.tsx
  Timeline.tsx
  Tooltip.tsx
  Watermark.tsx
  Avatar.tsx
  App.tsx
  Icons.ts
```

## 架构说明

本库采用 **Adapter + Wrapper 双层架构**，完全隔离对 antd 的直接依赖。

```
antd → adapters/ → *.tsx → @libs/ui
```

- **Adapter**（`adapters/`）：唯一允许 import antd 的层，做 API 转换
- **Wrapper**（`src/`）：功能封装，从 adapter 导入，暴露业务命名

**开发规范详见 [AGENTS.md](./AGENTS.md)**。

## 静态 API 处理

`message`、`notification`、`theme` 等对象通过 `StaticApiAdapter` 封装后由 `StaticApi.ts` 导出。
