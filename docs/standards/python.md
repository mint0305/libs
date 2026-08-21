# Python 共享库标准

- 使用 uv workspace 与 pyproject.toml 声明依赖。
- 包通过 `libs.<capability>` 命名空间导入，不跨包引用源码路径。
- core 保持低层；auth/cache/mail/notify/rbac/web 可以依赖 core，禁止反向依赖。
