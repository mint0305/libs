# libs-notify

## 职责边界

提供 notifier 接口和广播编排，具体通知渠道由消费方或适配包实现。

## 使用

通过 `libs.notify` 命名空间导入。

## 验证

```bash
uv run --package libs-notify python -m unittest discover
```
