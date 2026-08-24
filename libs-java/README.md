# common-libs

## 项目简介

工作空间共享的 Java 基础库集合，为所有 Spring Boot 微服务提供统一的依赖管理、通用工具、JPA 支持、Web 增强、邮件发送等能力。通过 Gradle Composite Build 机制被各业务服务引用，确保依赖版本一致性和基础能力复用。

## 技术栈

| 技术 | 用途 |
|------|------|
| Java 25 | 开发语言 |
| Gradle (Groovy DSL) | 构建工具 |
| Spring Boot 4.0.6 | 基础框架 |
| Spring Cloud 2025.1.1 | 微服务支持 |
| Spring AI 2.0.0-M6 | AI 集成 |
| Lombok | 代码简化 |

## 快速开始

版本和工具链配置集中在 `gradle.properties` 中管理。

```bash
# 构建全部子模块
./gradlew build

# 运行测试
./gradlew test

# 发布到内部 Nexus
./gradlew publish
```

## 目录结构

```text
common-libs/
  libs-dependencies/   # BOM 依赖版本管理
  libs-model/          # 纯模型、DTO、分页结果等框架无关类型
  libs-util/           # 通用工具（字符串、集合、数字、时间、JWT、POI 等）
  libs-web/            # Spring MVC / Web 基础设施
  libs-docs/           # 文档处理（Excel 导入导出等）
  libs-jpa/            # JPA 实体模板、Repository 辅助、Criteria 查询 DSL、JPA hooks
  libs-jdbc/           # SQL Builder、JDBC 查询、报表 DTO 映射、分页方言
  libs-mail/           # 邮件发送
  libs-langchain4j/    # AI/LLM 集成（LangChain4j）
  libs-springcore/     # Spring 感知工具类
```

## 子模块说明

| 子模块 | 说明 |
|--------|------|
| libs-dependencies | BOM / 版本约束平台，统一管理所有共享依赖版本 |
| libs-model | 纯模型与 DTO 类型：分页参数、分页结果、表格筛选条件等，不依赖 Spring/JPA |
| libs-util | 通用工具库：断言、字符串、集合、数字、时间处理，集成 Guava、Commons、Jackson、JWT、Thymeleaf |
| libs-web | Spring MVC / Web 基础设施、异常处理、请求上下文 |
| libs-docs | 文档处理能力，包含 Excel 导入导出等 |
| libs-jpa | JPA 实体模板、Repository 辅助、Criteria 查询 DSL、JPA hooks；软删除由应用实现，库不注册默认软删除策略 |
| libs-jdbc | SQL Builder、JDBC 查询、报表 DTO 映射、分页方言 |
| libs-mail | 基于 Spring Boot Mail Starter 的邮件发送 |
| libs-langchain4j | AI/LLM 集成，基于 LangChain4j 的统一客户端封装 |
| libs-springcore | Spring 上下文感知工具，依赖 libs-util |

`BaseJpaEntity` 提供 UUID、乐观锁以及统一审计字段：Java 使用 `createdBy/createdAt/updatedBy/updatedAt`，数据库使用 `created_by/created_at/updated_by/updated_at`。

## 相关文档

- [libs-util 详细文档](./libs-util/README.md)
- [工作空间规范](../../AGENTS.md)
