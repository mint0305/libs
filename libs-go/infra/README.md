# libs/infra

## 项目简介

工作空间级 Go 基础设施模块集合，由 9 个独立 Go 模块组成，通过 `go.work` 注册到工作空间。为各 Go 业务服务提供认证、数据库、配置、邮件、通知、Kubernetes 等通用基础设施能力。各模块可独立引用，也可组合使用。

## 技术栈

| 技术 | 用途 |
|------|------|
| Go 1.24 – 1.26 | 开发语言 |
| Gin | HTTP 框架（auth 模块） |
| jwt/v5 | JWT 认证 |
| sqlx | 数据库访问 |
| k8s client-go | Kubernetes 客户端 |
| gomail.v2 | 邮件发送 |
| resty/v2 | HTTP 通知客户端 |
| go.work | 多模块管理 |

## 快速开始

每个模块独立编译和测试：

```bash
# 进入具体模块目录
cd auth    # 或 config、db 等

# 编译检查
go build ./...

# 运行测试
go test ./...
```

所有模块已通过 `go.work` 注册，在工作空间根目录可直接 `go build ./...` 编译。

## 目录结构

```text
infra/
  auth/           # JWT/认证中间件（Gin）
  cicd/           # CI/CD 基础设施类型定义
  config/         # YAML 配置加载器
  db/             # 数据库访问层（PostgreSQL / MySQL via sqlx）
  mail/           # 邮件发送工具
  notify/         # HTTP Webhook 通知客户端
  repo/           # Repository 模式基础类型
  kubernetes/
    core/         # Kubernetes 客户端核心类型与辅助函数
    capability/   # Kubernetes 能力/特性抽象层
```

## 模块说明

| 模块 | Go module | 说明 |
|------|-----------|------|
| auth | libs/auth | Gin JWT 认证中间件 |
| cicd | libs/cicd | CI/CD 类型定义（脚手架） |
| config | libs/config | YAML 配置文件加载 |
| db | libs/db | sqlx 数据库封装（PostgreSQL、MySQL） |
| mail | libs/mail | gomail 邮件发送 |
| notify | libs/notify | HTTP Webhook 通知 |
| repo | libs/repo | Repository 基础类型（脚手架） |
| k8s-core | libs/k8s-core | K8s 客户端核心 |
| k8s-capability | libs/k8s-capability | K8s 能力抽象 |

## 相关文档

- [工作空间规范](../../AGENTS.md)
