# libs-core

## 职责边界

提供日志、编码、字符串、数字、文件和 shell 等低层能力，不反向依赖其他 libs-python 包。

## 使用

通过 `libs.core` 命名空间导入。

## 验证

```bash
uv run --package libs-core python -m unittest discover
```
