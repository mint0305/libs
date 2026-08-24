# Shared Libraries Agent 协议

## 上下文

本子仓库提供 TypeScript、Go、Java、Python、Flutter 共享库。消费方只能通过公开 package/module API 使用，不得引用其他包的内部源码。

## 约束

- 依赖方向保持从应用组合层到通用库；基础工具不得反向依赖 UI 或业务包。
- `libs-ts` 使用 pnpm、TypeScript 与 Biome；每个 workspace 根必须能解析 `@libs/devconfig`。
- 公共 API 变化必须同步 README、测试与消费方；禁止直接编辑生成产物。
- 包有特殊依赖边界时使用局部 AGENTS，否则继承本文件，不复制相同规则。

## 验证

```bash
node scripts/check-governance.mjs
pnpm check:web
```
