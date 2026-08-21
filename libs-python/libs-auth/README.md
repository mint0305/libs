# libs-auth

## 职责边界

提供 JWT、密码哈希和认证中间件，依赖 libs-core，不拥有具体应用用户模型。

## 使用

通过 `libs.auth` 命名空间导入。

## 验证

```bash
uv run --package libs-auth python -m unittest discover
```
