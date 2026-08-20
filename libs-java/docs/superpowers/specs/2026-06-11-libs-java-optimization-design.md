# libs-java 全面优化设计文档

> **策略**: 全面修复 + 清理（Strategy A）
> **范围**: 5 个独立子系统，合并为一个实施计划
> **日期**: 2026-06-11

## 目标

修复 libs-java 工具库中的数据正确性 bug、安全风险、构建反模式、设计缺陷和技术债务，使其达到生产就绪状态。

## 架构

按模块独立性分为 6 个 Phase：构建系统 → libs-jpa → libs-jdbc → libs-langchain4j → libs-docs → 文档。每个 Phase 独立可验证、可提交。修改集中在已有代码的 bug 修复和设计改进，不引入新模块。

**技术栈**: Java 25, Gradle, Spring Boot 4.0.6, Hibernate 6 (via Spring Data JPA), Apache POI 5.4, LangChain4j 1.15

---

## Phase 1: 构建系统

### 1.1 `gradle.properties`（新建）

集中管理 Nexus URL，替代 `build.gradle` 和 `settings.gradle` 中的 3 处硬编码。

### 1.2 root `build.gradle`

- 添加 Java toolchain: `java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }`
- 移除 `allowInsecureProtocol = true`（HTTP 发布有凭证泄露风险）
- `parse()` 重命名为 `findProp()`
- `version` 从 `'1.0'` 改为 `'1.0.0'`
- Nexus URL 改用 `gradle.properties` 属性引用

### 1.3 `settings.gradle`

`pluginManagement` 中 Nexus URL 改用属性引用。

### 1.4 BOM `libs-dependencies/build.gradle`

- 移除 `api 'org.apache.commons:commons-io:1.3.2'`（2007 年废弃的重定位 artifact）
- 移除重复的 `api 'org.apache.commons:commons-text:1.11.0'`（保留一行）

### 1.5 模块 Lombok 清理

root `build.gradle` 已全局配置 `annotationProcessor` + `compileOnly` lombok。以下模块移除冗余声明：

- `libs-model/build.gradle`: 移除 `api` 和 `annotationProcessor` lombok
- `libs-web/build.gradle`: 移除 `api` 和 `annotationProcessor` lombok
- `libs-docs/build.gradle`: 移除 `api` 和 `annotationProcessor` lombok
- `libs-jpa/build.gradle`: 移除 `annotationProcessor` lombok

### 1.6 `libs-docs/build.gradle` 死依赖清理

- 移除 `api "org.thymeleaf:thymeleaf"`（模块内无使用）
- 移除 `compileOnly 'org.springframework:spring-web'`（模块内无使用）
- 移除 `api "org.apache.poi:poi"`（`poi-ooxml` 已传递依赖）

### 1.7 `libs-jdbc/build.gradle` 清理

移除 `testImplementation 'com.h2database:h2'`（无集成测试使用）。

---

## Phase 2: libs-jpa

### 2.1 `BaseRepository.cacheable()` null 缓存修复

**文件**: `BaseRepository.java`

当前 `cache.put(key, value)` 会将 null 值存入缓存。后续调用命中缓存后返回 null，loader 永远不会被重新调用——导致瞬态失败变成永久数据丢失。

修复：在 `cache.put` 前添加 null 检查，null 时不缓存。

### 2.2 `ClassScanner.nthGenericArgClass()` 泛型遍历修复

**文件**: `libs-util/.../ClassScanner.java`

当前直接 `(ParameterizedType) subClass.getGenericSuperclass()` 在中间抽象类继承时（如 `AbstractFooRepo extends BaseRepository<Foo>` → `ConcreteFooRepo extends AbstractFooRepo`）ClassCastException。

修复：递归向上遍历类层次，直到找到 `ParameterizedType`。找不到时抛出描述性 `IllegalArgumentException`。

### 2.3 `EntityCommanderImpl.saveAll()` 简化

**文件**: `EntityCommanderImpl.java`

当前用 `PersistenceUnitUtil.getIdentifier()` 判断新增/更新。UUID 主键提前赋值时会误判为更新，导致 `merge` 一个不存在的实体。

修复：移除 ID 判断逻辑，统一使用 `entityManager.merge()`（对新增和更新均安全）。同时添加每 50 条 `flush()` + `clear()` 防止大批量 OOM。

### 2.4 `EntityCommanderImpl.deleteAll()` 批量 flush

**文件**: `EntityCommanderImpl.java`

添加每 50 条 `flush()` + `clear()`。

### 2.5 `Conditions` null/空守卫（快速失败）

**文件**: `Conditions.java`

当前 `Conditions.eq(field, null)` 因 `List.of(null)` 抛出不明确的 NPE。修复为快速失败：

- `eq(field, null)` → 抛 `IllegalArgumentException("value must not be null, use isNull() instead")`
- `ne(field, null)` → 同上
- `in(field, 空集合)` → 抛 `IllegalArgumentException("values must not be empty")`
- `notIn(field, 空集合)` → 同上

**注意**: `QueryBuilder` 层的 null 守卫保持不变——null 时跳过条件不添加（动态搜索的正确语义）。

### 2.6 `EntityCommanderImpl` 异常统一

**文件**: `EntityCommanderImpl.java`

所有 `throw new IllegalArgumentException(...)` → `throw new JpaInvalidParamException(...)`。与 `BaseRepository` 和 `QueryManagerImpl` 保持一致。

### 2.7 `FilterConditions` 修复

**文件**: `FilterConditions.java`

- `toPageParam()`: 使用 `normalizeOrDefault()` 的返回值（当前丢弃了返回值）
- `coerce()`: 类型转换失败时抛描述性 `IllegalArgumentException`，而非静默返回原值导致 Hibernate 深层报难懂异常

### 2.8 `QueryManagerImpl.exists()` 性能优化

**文件**: `QueryManagerImpl.java`

当前物化完整实体来判断存在性。改用 `cb.literal(1)` + `select` 做存在性检查。

### 2.9 API 清理

- `BaseRepository.pageContains()`: 添加 `@Deprecated(forRemoval = true)`
- `EntityCommander.persist(Object)`: 改为 `<T> void persist(T entity)`
- `EntityCommander.delete()` 接口上: 移除 `@Transactional`（Spring 代理不识别接口方法级事务注解）

### 2.10 `InstantAttributeConverter`

**文件**: `converter/InstantAttributeConverter.java`

移除 `autoApply = true`。Hibernate 6 已原生支持 `Instant` 到 `TIMESTAMP WITH TIME ZONE` 的映射。全局 autoApply 可能与 Hibernate 6 优化冲突。需要时手动标注 `@Convert`。

---

## Phase 3: libs-jdbc

### 3.1 `JdbcDialectResolver` 数据源检测

**文件**: `JdbcDialectResolver.java`

当前接收 `DataSource` 但永远返回 `LimitOffsetJdbcDialect`。改为通过 `connection.getMetaData().getDatabaseProductName()` 检测：

- "PostgreSQL" / "H2" → `LimitOffsetJdbcDialect`
- "SQL Server" / "Microsoft" → `SqlServerJdbcDialect`
- 异常或未知 → 默认 `LimitOffsetJdbcDialect`

### 3.2 `findOne()` 优化

**文件**: `JdbcQueryManagerImpl.java`

当前加载全部行再检查 `size() > 1`。在 SQL 后追加 ` LIMIT 2`，只取 2 条判断。

### 3.3 `SqlBuilder` 文档

**文件**: `SqlBuilder.java`

- 添加类级 Javadoc: "Not thread-safe. Each instance must be created and used within a single thread/request."
- `appendIfNotNull()` 添加 Javadoc 说明多参数语义：所有参数均非 null 时才追加

### 3.4 `findOne()` 异常

保持 `IllegalStateException` 类型，改进消息为: `"jdbc query returned more than one result for SQL: " + sql.toString()`

---

## Phase 4: libs-langchain4j

### 4.1 流式 timeout + 重试

**文件**: `Langchain4jConfiguration.java`, `Langchain4jProperties.java`

- `streamingChatModel()`: 添加 `.timeout()` 和 `.maxRetries()`
- `chatModel()`: 添加 `.maxRetries()`
- Properties 新增: `streamingTimeoutSeconds`（默认 300）、`maxRetries`（默认 2）

### 4.2 统一默认 temperature

**文件**: `Langchain4jConfiguration.java`

流式默认温度从 `0.7` 改为 `0.5`，与同步一致。

### 4.3 null bean 修复

**文件**: `Langchain4jConfiguration.java`

`embeddingModel()` 和 `embeddingClient()` 不再返回 null。改用内部 `@Configuration` 类 + `@ConditionalOnProperty(prefix = "langchain4j", name = {"embeddingBaseUrl", "embeddingModelName"})`，条件不满足时 bean 根本不注册。

### 4.4 `maxTokens` 配置

**文件**: `Langchain4jProperties.java`, `Langchain4jConfiguration.java`

Properties 新增 `maxTokens`。在 chat model builder 中传入（如非 null）。

### 4.5 命名规范统一

重命名 3 个类文件（大写 C/J → 小写 c/j）：

- `LangChain4jStructuredOutputClient` → `Langchain4jStructuredOutputClient`
- `LangChain4jToolCallingClient` → `Langchain4jToolCallingClient`
- `LangChain4jEmbeddingClient` → `Langchain4jEmbeddingClient`

`Langchain4jConfiguration` 中所有 `@ConditionalOnMissingBean` 和引用同步更新。

### 4.6 提取 `buildMessages` 到共享工具类

**新建**: `Langchain4jMessages.java`

将 `DefaultLangchain4jClient.buildMessages()` 提取为独立工具类 `Langchain4jMessages.build(systemPrompt, userPrompt)`。三个 Client 类统一调用。

### 4.7 工具执行异常处理

**文件**: `Langchain4jToolCallingClient.java`

`executor.execute()` 用 try-catch 包裹，异常时将错误信息作为 `ToolExecutionResultMessage` 反馈给 LLM，让 LLM 决定下一步，而非直接中断整个循环。

---

## Phase 5: libs-docs (Excel)

### 5.1 删除旧 `excel/` 包

删除整个 `libs-docs/src/main/java/common/libs/util/excel/` 目录（9 个文件）。只保留 `excel2/`。

### 5.2 `DefaultStyleProvider` 线程安全

**文件**: `DefaultStyleProvider.java`

移除 `headerStyle`/`dataStyle` 实例缓存字段，每次调用直接创建新样式。原因：`CellStyle` 绑定特定 `Workbook` 实例，跨 Workbook 共享会 `IllegalStateException`。

### 5.3 BigDecimal 精度修复

**文件**: `DefaultValueCodec.java`

- `BigDecimal.valueOf(num.doubleValue()).toPlainString()` → `new BigDecimal(num.toString()).toPlainString()`
- `BigDecimal.valueOf(((Number) value).doubleValue())` → `new BigDecimal(value.toString())`

### 5.4 `MappingValidator` 空循环补全

**文件**: `MappingValidator.java`

补全 `colNumByTitle` 的一致性校验逻辑：验证 `colNumByTitle` 中的每个 title→colNum 映射与 `colNumByField` + `titleByField` 的组合一致。

### 5.5 类型化异常

**新建**:
- `excel2/exception/ExcelImportException.java`
- `excel2/exception/ExcelExportException.java`

替换 `excel2/` 包中各处 `throw new RuntimeException(...)` 为对应类型异常。

### 5.6 Guava 清理

**文件**: `BooleanCodec.java`

`Sets.newHashSet(...)` → `Set.of(...)`，移除 `import com.google.common.collect.Sets`。

---

## Phase 6: 文档

### 6.1 `IMPLEMENTATION_SUMMARY.md`

重写以反映本次重构的实际变更。

### 6.2 `ARCHITECTURE.md`

- `libs-llm` → `libs-langchain4j`
- 确认 `@EnableXXX` 注解列表与实际代码一致

### 6.3 `README.md`

确认技术栈描述与 toolchain 配置一致，更新模块说明。
