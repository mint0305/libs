# libs-web

## 职责边界

提供 ASGI 中间件、API 响应和分页工具，不包含具体应用路由与领域模型。

## 使用

通过 `libs.web` 命名空间导入。

## 验证

```bash
uv run --package libs-web python -m unittest discover
```
