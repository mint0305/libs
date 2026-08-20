# libs/core

## 项目简介

Go 基础工具包集合，为工作空间内所有 Go 服务提供底层通用能力。按领域组织为 codec（编解码）、file（文件操作）、log（日志）、num（数字处理）、sh（Shell 执行）、str（字符串）、sys（系统信息）、term（终端交互）等模块，是 `libs/infra` 和各业务服务的基础依赖。

## 技术栈

| 技术 | 用途 |
|------|------|
| Go 1.24 | 开发语言 |
| go-toml/v2 | TOML 编解码 |
| yaml.v3 | YAML 编解码 |

## 快速开始

```bash
# 编译检查
go build ./...

# 运行测试
go test ./...
```

## 目录结构

```text
core/
  codec/          # 编解码工具（JSON、YAML、TOML）
  file/           # 文件操作
  log/            # 日志工具
  num/            # 数字处理
  sh/             # Shell 命令执行
  str/            # 字符串工具
  sys/            # 系统信息
  term/           # 终端交互
  docs/           # 详细文档
```

## 相关文档

- [详细文档](./docs/)
- [工作空间规范](../../AGENTS.md)
