# libs-cache

## 职责边界

提供内存缓存和 Redis 可替换接口，不包含应用特定 key 或失效策略。

## 使用

通过 `libs.cache` 命名空间导入。

## 验证

```bash
uv run --package libs-cache python -m unittest discover
```
