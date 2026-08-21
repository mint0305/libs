# TypeScript 共享库标准

- 使用 pnpm、TypeScript 与 Biome，配置从 `@libs/devconfig` 继承。
- workspace 包必须直接声明所用的 `@libs/*` 依赖。
- 使用命名导出；公共 API 变化增加类型和行为测试。
- 不同时引入 ESLint 或 Oxlint。
