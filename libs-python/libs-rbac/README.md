# libs-rbac

## 职责边界

提供角色、权限和检查器，依赖 libs-auth/libs-core，不拥有应用资源模型。

## 使用

通过 `libs.rbac` 命名空间导入。

## 验证

```bash
uv run --package libs-rbac python -m unittest discover
```
