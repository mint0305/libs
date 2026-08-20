# @libs/ui — Agent 协议

## 架构：Adapter + Wrapper 双层

```
antd
  │
  ▼
adapters/  ← 唯一 import from "antd" 的模块
  │         做 API 转换（prop 映射、默认值、类型简化）
  │         导出以 XxxAdapter 命名的内部组件
  ▼
*.tsx      ← Wrapper 层，import 从 adapter 来
             做功能封装（生命周期、组合、业务逻辑）
             导出以业务含义命名的公共 API
  │
  ▼
@libs/ui   ← 消费方 import 从此来
```

| 层 | 目录 | 职责 | 是否可 import antd |
|----|------|------|-------------------|
| Adapter | `adapters/` | API 转换、prop 窄化、默认值、统一类型 | ✅ 唯一允许的层 |
| Wrapper | `src/` 各文件 | 功能封装（trigger、lifecycle、组合）、readOnly 逻辑 | ❌ 必须通过 adapter |

## Adapter 层规则

### 导入
从 antd import 时必须使用 `Ant` 前缀别名：
```typescript
// ✅
import { Button as AntButton } from "antd";
// ❌
import { Button } from "antd";
```

### 导出
`XxxAdapter` **不允许直接透传** antd 组件，必须定义自己稳定的内部 API：
```typescript
// ✅ — 定义稳定接口，做 prop 转换
export interface ButtonAdapterProps { variant?: "primary" | "default" /* ... */ }
export const ButtonAdapter = (props: ButtonAdapterProps) => <AntButton {...(props as any)} />;

// ❌ — 直接透传
export const ButtonAdapter = AntButton;
```

转换包括：prop 改名、prop 窄化、默认值设定、Dayjs↔string 映射。

### 禁止透传 re-export
禁止从 antd 直接 re-export **任何内容**（组件、类型、枚举、函数、locale 对象等）。
所有 antd 的输出必须经过 adapter 的 API 转换才能对外暴露：
```typescript
// ❌
export { Alert } from "antd";
export type { ColumnsType } from "antd/es/table";

// ✅ — 通过 adapter 转换后导出
export interface AlertAdapterProps { ... }
export const AlertAdapter = (props: AlertAdapterProps) => <AntAlert ... />;
```

### Hook 型 Adapter
纯 hook 的 adapter 放在 `adapters/hooks/` 目录下：
```
adapters/
  hooks/
    useConfirmAdapter.ts
    useFormAdapter.ts
```
```typescript
// ✅
import { useFormAdapter } from "../adapters/hooks/useFormAdapter";
```

### 导出范围
`adapters/index.ts` 只暴露有业务意义的 adapter，**不暴露**纯数据层的 adapter。
Wrapper 直接从具体 adapter 文件导入，不从 barrel 导入：
```typescript
// ✅
import { ButtonAdapter } from "../adapters/ButtonAdapter";
// ❌
import { ButtonAdapter } from "../adapters";
```

## Wrapper 层规则
- 每个 Adapter 对应一个 Wrapper 文件
- Wrapper 负责 trigger、beforeOpen/Close 生命周期、closing animation guard、组件组合、readOnly 逻辑
- Wrapper 从 adapter 导入，导出业务命名（`export const Xxx = ...`）

## 静态 API
`message`、`notification`、`theme` 通过 `StaticApiAdapter` 封装，由 `StaticApi.ts` 以业务名称导出。

## 验证
```bash
pnpm build     # 构建
pnpm test:run  # 测试
pnpm lint      # 检查
```
