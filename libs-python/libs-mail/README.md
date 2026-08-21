# libs-mail

## 职责边界

提供 SMTP 与 HTML 邮件模板抽象，不包含具体产品收件人和业务通知规则。

## 使用

通过 `libs.mail` 命名空间导入。

## 验证

```bash
uv run --package libs-mail python -m unittest discover
```
