# 共享库标准

- 公共 API 必须通过 package/module entrypoint 导出。
- 基础工具包不得依赖 UI、应用或业务包。
- 框架 adapter 必须隔离第三方 API，不直接 re-export 第三方组件与类型。
- README 说明用途、边界、使用和验证；特殊守卫放在局部 AGENTS。
