# libs-java 全面优化 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix data-correctness bugs, security risks, build anti-patterns, design flaws, and technical debt across 5 subsystems to bring libs-java to production-ready quality.

**Architecture:** 6 independent phases executed sequentially: Build System → libs-jpa → libs-jdbc → libs-langchain4j → libs-docs → Documentation. Each phase is independently compilable and committable. Changes are focused on bug fixes and improvements to existing code — no new modules introduced.

**Tech Stack:** Java 25, Gradle 8, Spring Boot 4.0.6, Hibernate 6 (via Spring Data JPA), Apache POI 5.4, LangChain4j 1.15

**Spec:** `docs/superpowers/specs/2026-06-11-libs-java-optimization-design.md`

---

## File Structure

### Files to Create
| File | Responsibility |
|------|---------------|
| `gradle.properties` | Centralized Nexus URL properties |
| `libs-langchain4j/.../client/Langchain4jMessages.java` | Shared message-building utility |
| `libs-docs/.../excel2/exception/ExcelExportException.java` | Typed export exception |
| `libs-docs/.../excel2/exception/ExcelImportException.java` | Typed import exception |

### Files to Modify
| File | Changes |
|------|---------|
| `build.gradle` (root) | Toolchain, security, naming, version |
| `settings.gradle` | Nexus URL property reference |
| `libs-dependencies/build.gradle` | Remove dead dependencies |
| `libs-model/build.gradle` | Remove redundant Lombok |
| `libs-web/build.gradle` | Remove redundant Lombok |
| `libs-docs/build.gradle` | Remove dead deps + redundant Lombok |
| `libs-jpa/build.gradle` | Remove redundant Lombok annotationProcessor |
| `libs-jdbc/build.gradle` | Remove unused H2 test dep |
| `libs-util/.../ClassScanner.java` | Fix generic type hierarchy traversal |
| `libs-jpa/.../BaseRepository.java` | Fix null caching, deprecate pageContains |
| `libs-jpa/.../EntityCommanderImpl.java` | Simplify saveAll, add batch flush, unify exceptions |
| `libs-jpa/.../EntityCommander.java` | Generic persist, remove interface @Transactional |
| `libs-jpa/.../condition/Conditions.java` | Add null/empty fast-fail guards |
| `libs-jpa/.../FilterConditions.java` | Fix toPageParam return, coerce error handling |
| `libs-jpa/.../condition/QueryManagerImpl.java` | Optimize exists() with SELECT 1 |
| `libs-jpa/.../converter/InstantAttributeConverter.java` | Remove autoApply |
| `libs-jdbc/.../dialect/JdbcDialectResolver.java` | Implement real DataSource detection |
| `libs-jdbc/.../JdbcQueryManagerImpl.java` | Optimize findOne with LIMIT 2 |
| `libs-jdbc/.../SqlBuilder.java` | Add thread-safety Javadoc |
| `libs-langchain4j/.../config/Langchain4jConfiguration.java` | Timeout, retry, temperature, null bean fix, maxTokens |
| `libs-langchain4j/.../config/Langchain4jProperties.java` | Add streamingTimeoutSeconds, maxRetries, maxTokens |
| `libs-langchain4j/.../client/DefaultLangchain4jClient.java` | Use Langchain4jMessages |
| `libs-langchain4j/.../client/LangChain4jStructuredOutputClient.java` | Rename + use Langchain4jMessages |
| `libs-langchain4j/.../client/LangChain4jToolCallingClient.java` | Rename + use Langchain4jMessages + exception handling |
| `libs-langchain4j/.../client/LangChain4jEmbeddingClient.java` | Rename |
| `libs-docs/.../excel2/style/DefaultStyleProvider.java` | Remove CellStyle caching |
| `libs-docs/.../excel2/codec/DefaultValueCodec.java` | Fix BigDecimal precision |
| `libs-docs/.../excel2/metadata/MappingValidator.java` | Complete validation loop |
| `libs-docs/.../excel2/codec/BooleanCodec.java` | Remove Guava |

### Files to Delete
| File | Reason |
|------|--------|
| `libs-docs/.../excel/*.java` (9 files) | Old package replaced by excel2/ |

---

## Phase 1: Build System

### Task 1: Create gradle.properties

**Files:**
- Create: `D:\ops-platform\internals\libs-java\gradle.properties`

- [ ] **Step 1: Create gradle.properties**

```properties
staNexusUrlSnapshot=http://sta-nexus.NEED_TO_CHANGE.com/repository/maven-snapshots/
staNexusUrlRelease=http://sta-nexus.NEED_TO_CHANGE.com/repository/maven-releases/
staNexusPublicUrl=https://sta-nexus.NEED_TO_CHANGE.com/repository/maven-public/
```

- [ ] **Step 2: Commit**

```bash
git add gradle.properties
git commit -m "build: add gradle.properties for centralized Nexus URLs"
```

---

### Task 2: Fix root build.gradle

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\build.gradle`

- [ ] **Step 1: Rewrite root build.gradle**

Replace the entire file with:

```groovy
plugins {
    id 'java'
}

group = 'libs-java'
version = '1.0.0'

String findProp(String key) { return providers.gradleProperty(key).getOrElse("") }

subprojects {
    apply plugin: "maven-publish"

    Boolean java = !project.name.contains("-dependencies")
    apply plugin: java ? 'java-library' : 'java-platform'

    if (java) {
        java {
            toolchain {
                languageVersion = JavaLanguageVersion.of(25)
            }
        }
    }

    dependencies {
        if (java) {
            annotationProcessor "org.projectlombok:lombok"
            compileOnly "org.projectlombok:lombok"

            api platform(project(":libs-dependencies"))
            annotationProcessor platform(project(":libs-dependencies"))
        }
    }

    publishing {
        publications {
            maven(MavenPublication) {
                from java ? components.java : components.javaPlatform
                groupId = project.group
                artifactId = project.name
                version = project.version
            }
        }
        repositories {
            maven {
                url version.endsWith('SNAPSHOT') ? findProp("staNexusUrlSnapshot") : findProp("staNexusUrlRelease")
                credentials {
                    username findProp("STA_NEXUS_USERNAME")
                    password findProp("STA_NEXUS_PASSWORD")
                }
            }
        }
    }

    repositories {
        maven { url findProp("staNexusPublicUrl") }
    }

    tasks.withType(JavaCompile) {
        options.encoding = "UTF-8"
    }
}
```

Key changes:
- Added `java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }` inside `subprojects`
- Removed `allowInsecureProtocol = true`
- Renamed `parse()` → `findProp()`, using `providers.gradleProperty()`
- Version `'1.0'` → `'1.0.0'`
- Nexus URLs now reference `gradle.properties` via `findProp()`

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat compileJava
```

Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add build.gradle
git commit -m "build: fix root build.gradle - toolchain, security, naming"
```

---

### Task 3: Fix settings.gradle

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\settings.gradle`

- [ ] **Step 1: Update settings.gradle**

Replace line 3 (`maven { url "https://sta-nexus.NEED_TO_CHANGE.com/repository/maven-public/" }`) with a property reference:

```groovy
pluginManagement{
    repositories {
        maven { url providers.gradleProperty("staNexusPublicUrl").getOrElse("https://sta-nexus.NEED_TO_CHANGE.com/repository/maven-public/") }
    }
}
rootProject.name = 'libs-java'

include 'libs-model'
include 'libs-web'
include "libs-mail"
include "libs-util"
include "libs-docs"
include 'libs-jpa'
include 'libs-springcore'
include "libs-dependencies"
include 'libs-oauth2'
include 'libs-langchain4j'
include 'libs-rbac'
include 'libs-starter'
include 'libs-jdbc'
```

- [ ] **Step 2: Verify**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat compileJava
```

- [ ] **Step 3: Commit**

```bash
git add settings.gradle
git commit -m "build: settings.gradle uses property reference for Nexus URL"
```

---

### Task 4: Clean BOM dependencies

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-dependencies\build.gradle`

- [ ] **Step 1: Remove dead dependencies**

Remove these two lines from `libs-dependencies/build.gradle`:
- Line 16: `api 'org.apache.commons:commons-io:1.3.2'` (deprecated relocation artifact from 2007)
- Line 19: `api "org.apache.poi:poi:5.4.0"` (redundant — poi-ooxml already transitively includes it)

Also check for a duplicate `commons-text` line and remove one if present.

- [ ] **Step 2: Verify**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-dependencies/build.gradle
git commit -m "build: remove deprecated commons-io and redundant poi from BOM"
```

---

### Task 5: Clean module Lombok declarations

**Files:**
- Modify: `libs-model/build.gradle`
- Modify: `libs-web/build.gradle`
- Modify: `libs-docs/build.gradle`
- Modify: `libs-jpa/build.gradle`

- [ ] **Step 1: Clean libs-model/build.gradle**

Remove lines 2-3 (`api "org.projectlombok:lombok"` and `annotationProcessor "org.projectlombok:lombok"`). Result:

```groovy
dependencies {
    testImplementation "org.junit.jupiter:junit-jupiter"
    testRuntimeOnly "org.junit.platform:junit-platform-launcher"
}

test {
    useJUnitPlatform()
}
```

- [ ] **Step 2: Clean libs-web/build.gradle**

Remove lines 9-10 (`api 'org.projectlombok:lombok'` and `annotationProcessor 'org.projectlombok:lombok'`). Result:

```groovy
dependencies {
    api project(':libs-model')
    api project(':libs-springcore')

    api "org.springframework.boot:spring-boot-starter-web"
    api "org.springframework.boot:spring-boot-starter-validation"

    testImplementation 'org.springframework.boot:spring-boot-starter-test'
    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

test {
    useJUnitPlatform()
}
```

- [ ] **Step 3: Clean libs-docs/build.gradle**

Remove Lombok lines (18-19), Thymeleaf (line 12), Spring Web (line 15), and redundant poi (line 9). Result:

```groovy
description = 'Document processing module: Excel import/export utilities'

dependencies {
    api project(':libs-util')

    api "org.apache.poi:poi-ooxml"
    api "org.apache.poi:poi-scratchpad"

    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

test {
    useJUnitPlatform()
}
```

- [ ] **Step 4: Clean libs-jpa/build.gradle**

Remove line 2 (`annotationProcessor "org.projectlombok:lombok"`). Result:

```groovy
dependencies {
    api project(":libs-util")
    api project(":libs-model")
    api 'org.springframework.boot:spring-boot-starter-data-jpa'
    api 'org.springframework.boot:spring-boot-starter-validation'

    testImplementation 'com.h2database:h2'
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

test {
    useJUnitPlatform()
}
```

- [ ] **Step 5: Clean libs-jdbc/build.gradle**

Remove line 6 (`testImplementation 'com.h2database:h2'` — unused). Result:

```groovy
dependencies {
    api project(":libs-model")
    api project(":libs-util")
    api 'org.springframework.boot:spring-boot-starter-jdbc'

    testImplementation 'org.springframework.boot:spring-boot-starter-test'
    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

test {
    useJUnitPlatform()
}
```

- [ ] **Step 6: Verify full build**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat compileJava
```

Expected: BUILD SUCCESSFUL (all modules compile)

- [ ] **Step 7: Commit**

```bash
git add libs-model/build.gradle libs-web/build.gradle libs-docs/build.gradle libs-jpa/build.gradle libs-jdbc/build.gradle
git commit -m "build: remove redundant Lombok, dead deps from module build files"
```

---

## Phase 2: libs-jpa

### Task 6: Fix ClassScanner.nthGenericArgClass() generic traversal

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-util\src\main\java\common\libs\util\ClassScanner.java:49-53`

- [ ] **Step 1: Replace nthGenericArgClass method**

Replace lines 49-53 with:

```java
    public static <T> Class<T> nthGenericArgClass(Class<?> subClass, int index) {
        Type current = subClass.getGenericSuperclass();
        while (current != null) {
            if (current instanceof ParameterizedType pt) {
                Type[] args = pt.getActualTypeArguments();
                if (index < args.length && args[index] instanceof Class<?> cls) {
                    return (Class<T>) cls;
                }
                current = ((Class<?>) pt.getRawType()).getGenericSuperclass();
            } else if (current instanceof Class<?> cls) {
                current = cls.getGenericSuperclass();
            } else {
                break;
            }
        }
        throw new IllegalArgumentException(
            "Cannot resolve generic type at index " + index + " for class: " + subClass.getName());
    }
```

This fixes ClassCastException when intermediate abstract classes exist in the hierarchy (e.g., `AbstractFooRepo extends BaseRepository<Foo>` → `ConcreteFooRepo extends AbstractFooRepo`).

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-util:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-util/src/main/java/common/libs/util/ClassScanner.java
git commit -m "fix(jpa): ClassScanner recursive generic type hierarchy traversal"
```

---

### Task 7: Fix BaseRepository.cacheable() null caching bug

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\BaseRepository.java:160-162`

- [ ] **Step 1: Add null guard before cache.put**

Replace lines 160-162:

```java
        R value = loader.get();
        cache.put(key, value);
        return value;
```

With:

```java
        R value = loader.get();
        if (value != null) {
            cache.put(key, value);
        }
        return value;
```

This prevents permanent caching of null values which would turn transient failures into permanent data loss.

- [ ] **Step 2: Add @Deprecated to pageContains**

Add deprecation annotation to `pageContains()` (line 58):

```java
    @Deprecated(forRemoval = true)
    public AppPageResult<T> pageContains(AppPageParam page, Consumer<QueryBuilder<T>> specBuilder) {
        return page(page, specBuilder);
    }
```

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/BaseRepository.java
git commit -m "fix(jpa): prevent null caching in cacheable(), deprecate pageContains()"
```

---

### Task 8: Simplify EntityCommanderImpl.saveAll() and add batch flush

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\EntityCommanderImpl.java`

- [ ] **Step 1: Replace saveAll method**

Replace lines 59-78 with:

```java
    @Override
    public <T> List<T> saveAll(Iterable<T> entities) {
        if (entities == null) {
            throw new JpaInvalidParamException("Entities must not be null");
        }
        List<T> result = new ArrayList<>();
        int count = 0;
        for (T entity : entities) {
            if (entity == null) {
                continue;
            }
            result.add(entityManager.merge(entity));
            count++;
            if (count % 50 == 0) {
                entityManager.flush();
                entityManager.clear();
            }
        }
        return result;
    }
```

Key changes:
- Removed `PersistenceUnitUtil.getIdentifier()` check (UUID pre-assignment caused false "update" detection)
- Unified to `merge()` for both new and existing entities
- Added batch flush/clear every 50 entities to prevent OOM

- [ ] **Step 2: Add batch flush to deleteAll**

Replace lines 80-90 with:

```java
    @Override
    public <T> void deleteAll(Iterable<T> entities) {
        if (entities == null) {
            throw new JpaInvalidParamException("Entities must not be null");
        }
        int count = 0;
        for (T entity : entities) {
            if (entity != null) {
                entityManager.remove(entity);
                count++;
                if (count % 50 == 0) {
                    entityManager.flush();
                    entityManager.clear();
                }
            }
        }
    }
```

- [ ] **Step 3: Unify all exceptions to JpaInvalidParamException**

Replace all `throw new IllegalArgumentException(...)` with `throw new JpaInvalidParamException(...)` in:
- `persist()` line 30
- `updateById()` line 38
- `delete()` line 46
- `save()` line 54
- `deleteAllAndFlush()` (if applicable)

Add import at top of file:
```java
import common.libs.jpa.exception.JpaInvalidParamException;
```

Remove import:
```java
import jakarta.persistence.PersistenceUnitUtil;
```

- [ ] **Step 4: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 5: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/EntityCommanderImpl.java
git commit -m "fix(jpa): simplify saveAll to merge, add batch flush, unify exceptions"
```

---

### Task 9: Fix EntityCommander interface

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\EntityCommander.java`

- [ ] **Step 1: Generic persist and remove interface @Transactional**

Replace the entire file content with:

```java
package common.libs.jpa;

import java.util.List;

public interface EntityCommander {
    /**
     * 持久化实体（新增）
     */
    <T> void persist(T entity);

    /**
     * 根据ID更新实体
     */
    <T> void updateById(T entity);

    /**
     * 删除实体
     */
    <T> void delete(T entity);

    /**
     * 保存实体（如果存在则更新，否则新增）
     */
    <T> T save(T entity);

    /**
     * 批量保存实体
     */
    <T> List<T> saveAll(Iterable<T> entities);

    /**
     * 批量删除实体
     */
    <T> void deleteAll(Iterable<T> entities);

    <T> void deleteAllAndFlush(Iterable<T> entities);
}
```

Key changes:
- `void persist(Object convert)` → `<T> void persist(T entity)` (type-safe)
- Removed `@Transactional` from `delete()` interface method (Spring proxy ignores interface-level transaction annotations)
- Removed `import org.springframework.transaction.annotation.Transactional`

- [ ] **Step 2: Update EntityCommanderImpl.persist signature**

In `EntityCommanderImpl.java`, change the `persist` method from:

```java
    @Override
    public void persist(Object convert) {
        if (convert == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        entityManager.persist(convert);
    }
```

To:

```java
    @Override
    public <T> void persist(T entity) {
        if (entity == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        entityManager.persist(entity);
    }
```

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/EntityCommander.java libs-jpa/src/main/java/common/libs/jpa/EntityCommanderImpl.java
git commit -m "fix(jpa): generic persist signature, remove interface @Transactional"
```

---

### Task 10: Add Conditions null/empty fast-fail guards

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\condition\Conditions.java`

- [ ] **Step 1: Add null guard to eq()**

Replace `eq()` (lines 20-23):

```java
    public static <E> Condition<E> eq(String field, Object value) {
        if (value == null) {
            throw new IllegalArgumentException("Conditions.eq(): value must not be null for field '" + field + "', use isNull() instead");
        }
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.equal(root.get(field), value));
    }
```

- [ ] **Step 2: Add null guard to ne()**

Replace `ne()` (lines 25-28):

```java
    public static <E> Condition<E> ne(String field, Object value) {
        if (value == null) {
            throw new IllegalArgumentException("Conditions.ne(): value must not be null for field '" + field + "', use isNotNull() instead");
        }
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.notEqual(root.get(field), value));
    }
```

- [ ] **Step 3: Add empty guard to in()**

Replace `in()` (lines 72-75):

```java
    public static <E> Condition<E> in(String field, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            throw new IllegalArgumentException("Conditions.in(): values must not be empty for field '" + field + "'");
        }
        return new Condition<>(field, values,
            (root, q, cb) -> root.get(field).in(values));
    }
```

- [ ] **Step 4: Add empty guard to notIn()**

Replace `notIn()` (lines 77-80):

```java
    public static <E> Condition<E> notIn(String field, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            throw new IllegalArgumentException("Conditions.notIn(): values must not be empty for field '" + field + "'");
        }
        return new Condition<>(field, values,
            (root, q, cb) -> cb.not(root.get(field).in(values)));
    }
```

**IMPORTANT:** Do NOT modify `QueryBuilder` — its null guards (skipping null conditions) are correct for dynamic search semantics.

- [ ] **Step 5: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 6: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/condition/Conditions.java
git commit -m "fix(jpa): Conditions null/empty fast-fail guards for eq, ne, in, notIn"
```

---

### Task 11: Fix FilterConditions

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\FilterConditions.java`

- [ ] **Step 1: Fix toPageParam to use return value**

Replace lines 57-63:

```java
    public static AppPageParam toPageParam(TableSearchRequest request) {
        AppPageParam param = new AppPageParam();
        param.setPageIndex(request.getPageIndex());
        param.setPageSize(request.getPageSize());
        return param.normalizeOrDefault();
    }
```

The key change is `return param.normalizeOrDefault()` instead of discarding the return value.

- [ ] **Step 2: Fix coerce() to throw on conversion failure**

Replace the last two lines of the `coerce()` method (lines 170-171):

```java
        throw new IllegalArgumentException(
            "Cannot coerce value '" + strValue + "' (type " + value.getClass().getSimpleName() + ") to target field type " + fieldType.getSimpleName());
```

Instead of `log.debug(...)` + `return value` (which silently passes unconverted values to Hibernate).

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/FilterConditions.java
git commit -m "fix(jpa): FilterConditions use normalizeOrDefault return, coerce throws on failure"
```

---

### Task 12: Optimize QueryManagerImpl.exists()

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\condition\QueryManagerImpl.java:52-57`

- [ ] **Step 1: Replace exists() with SELECT 1 approach**

Replace lines 52-57:

```java
    @Override
    public <E> boolean exists(QueryBuilder<E> queryBuilder) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Integer> cq = cb.createQuery(Integer.class);
        Root<E> root = cq.from(queryBuilder.getClazz());

        List<Predicate> predicates = new ArrayList<>();
        for (Condition<E> condition : queryBuilder.conditions()) {
            predicates.add(condition.predicate().apply(root, cq, cb));
        }
        cq.select(cb.literal(1)).where(cb.and(predicates.toArray(new Predicate[0])));

        return entityManager.createQuery(cq).setMaxResults(1).getResultList().size() > 0;
    }
```

This avoids materializing full entities — just checks `SELECT 1 FROM ... WHERE ... LIMIT 1`.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/condition/QueryManagerImpl.java
git commit -m "perf(jpa): exists() uses SELECT 1 instead of full entity materialization"
```

---

### Task 13: Remove InstantAttributeConverter autoApply

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jpa\src\main\java\common\libs\jpa\converter\InstantAttributeConverter.java`

- [ ] **Step 1: Remove autoApply**

Change line 22 from:
```java
@Converter(autoApply = true)
```
To:
```java
@Converter
```

Update the class Javadoc to note: "Hibernate 6 natively supports Instant to TIMESTAMP WITH TIME ZONE mapping. Apply this converter manually via @Convert only when custom behavior is needed."

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-jpa/src/main/java/common/libs/jpa/converter/InstantAttributeConverter.java
git commit -m "fix(jpa): remove autoApply from InstantAttributeConverter for Hibernate 6 compat"
```

---

### Task 14: Run libs-jpa tests

- [ ] **Step 1: Run all libs-jpa tests**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jpa:test :libs-util:test
```

Expected: All tests pass. Fix any compilation errors or test failures before proceeding.

- [ ] **Step 2: Commit any test fixes if needed**

---

## Phase 3: libs-jdbc

### Task 15: Implement JdbcDialectResolver DataSource detection

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jdbc\src\main\java\common\libs\jdbc\dialect\JdbcDialectResolver.java`

- [ ] **Step 1: Replace JdbcDialectResolver**

Replace the entire file:

```java
package common.libs.jdbc.dialect;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

public final class JdbcDialectResolver {
    private JdbcDialectResolver() {
    }

    public static JdbcDialect resolve(DataSource dataSource) {
        if (dataSource == null) {
            return new LimitOffsetJdbcDialect();
        }
        try (Connection conn = dataSource.getConnection()) {
            String productName = conn.getMetaData().getDatabaseProductName().toLowerCase();
            if (productName.contains("sql server") || productName.contains("microsoft")) {
                return new SqlServerJdbcDialect();
            }
            return new LimitOffsetJdbcDialect();
        } catch (SQLException e) {
            return new LimitOffsetJdbcDialect();
        }
    }
}
```

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jdbc:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-jdbc/src/main/java/common/libs/jdbc/dialect/JdbcDialectResolver.java
git commit -m "fix(jdbc): JdbcDialectResolver detects database type from DataSource metadata"
```

---

### Task 16: Optimize JdbcQueryManagerImpl.findOne()

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jdbc\src\main\java\common\libs\jdbc\JdbcQueryManagerImpl.java`

- [ ] **Step 1: Replace findOne() with LIMIT 2 approach**

Replace lines 29-39:

```java
    @Override
    public <T> Optional<T> findOne(SqlBuilder sql, Class<T> resultType) {
        String limitedSql = sql.toString() + " LIMIT 2";
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(limitedSql, params(sql));
        List<T> results = MapUtil.convertUnderlineMapListObj(rows, resultType);
        if (results.isEmpty()) {
            return Optional.empty();
        }
        if (results.size() > 1) {
            throw new IllegalStateException("jdbc query returned more than one result for SQL: " + sql.toString());
        }
        return Optional.of(results.getFirst());
    }
```

This avoids loading all rows — only fetches 2 to detect non-uniqueness.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jdbc:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-jdbc/src/main/java/common/libs/jdbc/JdbcQueryManagerImpl.java
git commit -m "perf(jdbc): findOne() uses LIMIT 2 instead of loading all rows"
```

---

### Task 17: Add SqlBuilder thread-safety documentation

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-jdbc\src\main\java\common\libs\jdbc\SqlBuilder.java`

- [ ] **Step 1: Add class-level Javadoc**

Add Javadoc before the class declaration (line 14):

```java
/**
 * Fluent SQL builder with named parameter support.
 *
 * <p>Not thread-safe. Each instance must be created and used within a single thread/request.</p>
 */
public class SqlBuilder {
```

- [ ] **Step 2: Add Javadoc to appendIfNotNull**

Add Javadoc before `appendIfNotNull` (line 40):

```java
    /**
     * Appends the segment only if ALL values are non-null.
     * For single-value checks, use {@link #appendIfNotBlank} or {@link #appendIfNotEmpty} instead.
     */
    public SqlBuilder appendIfNotNull(String segment, Object... values) {
```

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jdbc:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-jdbc/src/main/java/common/libs/jdbc/SqlBuilder.java
git commit -m "docs(jdbc): add thread-safety and appendIfNotNull Javadoc to SqlBuilder"
```

---

### Task 18: Run libs-jdbc tests

- [ ] **Step 1: Run all libs-jdbc tests**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-jdbc:test
```

Expected: All tests pass.

---

## Phase 4: libs-langchain4j

### Task 19: Add streaming timeout, retry, and temperature fix

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-langchain4j\src\main\java\common\libs\langchain4j\config\Langchain4jProperties.java`
- Modify: `D:\ops-platform\internals\libs-java\libs-langchain4j\src\main\java\common\libs\langchain4j\config\Langchain4jConfiguration.java`

- [ ] **Step 1: Add new properties to Langchain4jProperties**

Add three new fields to `Langchain4jProperties.java`:

```java
    private Integer streamingTimeoutSeconds;
    private Integer maxRetries;
    private Integer maxTokens;
```

Full file after change:

```java
package common.libs.langchain4j.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "langchain4j")
public class Langchain4jProperties {
    private String baseUrl;
    private String apiKey;
    private String modelName;
    private Double temperature;
    private Integer timeoutSeconds;
    private Integer streamingTimeoutSeconds;
    private Integer maxRetries;
    private Integer maxTokens;
    private String embeddingBaseUrl;
    private String embeddingModelName;
    private Integer embeddingTimeoutSeconds;
    private Integer embeddingMaxRetries;
}
```

- [ ] **Step 2: Fix Langchain4jConfiguration**

Replace the entire `Langchain4jConfiguration.java`:

```java
package common.libs.langchain4j.config;

import common.libs.langchain4j.client.*;
import dev.langchain4j.http.client.spring.restclient.SpringRestClient;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.StreamingChatModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import dev.langchain4j.model.openai.OpenAiEmbeddingModel;
import dev.langchain4j.model.openai.OpenAiStreamingChatModel;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

@Configuration
@EnableConfigurationProperties(Langchain4jProperties.class)
public class Langchain4jConfiguration {

    @Bean
    @ConditionalOnMissingBean(ChatModel.class)
    public ChatModel chatModel(Langchain4jProperties props) {
        int timeout = props.getTimeoutSeconds() != null ? props.getTimeoutSeconds() : 120;
        int retries = props.getMaxRetries() != null ? props.getMaxRetries() : 2;
        double temp = props.getTemperature() != null ? props.getTemperature() : 0.5;
        var builder = OpenAiChatModel.builder()
                .httpClientBuilder(SpringRestClient.builder())
                .baseUrl(props.getBaseUrl())
                .apiKey(props.getApiKey())
                .modelName(props.getModelName())
                .temperature(temp)
                .parallelToolCalls(false)
                .timeout(Duration.ofSeconds(timeout))
                .maxRetries(retries);
        if (props.getMaxTokens() != null) {
            builder.maxOutputTokens(props.getMaxTokens());
        }
        return builder.build();
    }

    @Bean
    @ConditionalOnMissingBean(StreamingChatModel.class)
    public StreamingChatModel streamingChatModel(Langchain4jProperties props) {
        int timeout = props.getStreamingTimeoutSeconds() != null ? props.getStreamingTimeoutSeconds() : 300;
        int retries = props.getMaxRetries() != null ? props.getMaxRetries() : 2;
        double temp = props.getTemperature() != null ? props.getTemperature() : 0.5;
        var builder = OpenAiStreamingChatModel.builder()
                .httpClientBuilder(SpringRestClient.builder())
                .baseUrl(props.getBaseUrl())
                .apiKey(props.getApiKey())
                .modelName(props.getModelName())
                .temperature(temp)
                .parallelToolCalls(false)
                .timeout(Duration.ofSeconds(timeout))
                .maxRetries(retries);
        if (props.getMaxTokens() != null) {
            builder.maxOutputTokens(props.getMaxTokens());
        }
        return builder.build();
    }

    @Configuration
    @ConditionalOnProperty(prefix = "langchain4j", name = {"embeddingBaseUrl", "embeddingModelName"})
    static class EmbeddingConfiguration {
        @Bean
        @ConditionalOnMissingBean(EmbeddingModel.class)
        public EmbeddingModel embeddingModel(Langchain4jProperties props) {
            int timeout = props.getEmbeddingTimeoutSeconds() != null ? props.getEmbeddingTimeoutSeconds() : 60;
            int retries = props.getEmbeddingMaxRetries() != null ? props.getEmbeddingMaxRetries() : 2;
            return OpenAiEmbeddingModel.builder()
                    .httpClientBuilder(SpringRestClient.builder())
                    .baseUrl(props.getEmbeddingBaseUrl())
                    .apiKey(props.getApiKey())
                    .modelName(props.getEmbeddingModelName())
                    .timeout(Duration.ofSeconds(timeout))
                    .maxRetries(retries)
                    .build();
        }

        @Bean
        @ConditionalOnMissingBean(EmbeddingClient.class)
        public EmbeddingClient embeddingClient(EmbeddingModel embeddingModel) {
            return new Langchain4jEmbeddingClient(embeddingModel);
        }
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jClient.class)
    public Langchain4jClient langchain4jClient(ChatModel chatModel, StreamingChatModel streamingChatModel) {
        return new DefaultLangchain4jClient(chatModel, streamingChatModel);
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jStructuredOutputClient.class)
    public Langchain4jStructuredOutputClient structuredOutputClient(ChatModel chatModel) {
        return new Langchain4jStructuredOutputClient(chatModel);
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jToolCallingClient.class)
    public Langchain4jToolCallingClient toolCallingClient(ChatModel chatModel) {
        return new Langchain4jToolCallingClient(chatModel);
    }
}
```

Key changes:
- Streaming model: added `.timeout()` and `.maxRetries()`
- Temperature default unified to `0.5` for both sync and streaming
- `embeddingModel()` and `embeddingClient()` moved to inner `@Configuration` class with `@ConditionalOnProperty` — no more null bean returns
- Added `maxTokens` support
- Renamed `LangChain4j*` → `Langchain4j*` in all bean references

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-langchain4j:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-langchain4j/src/main/java/common/libs/langchain4j/config/Langchain4jProperties.java libs-langchain4j/src/main/java/common/libs/langchain4j/config/Langchain4jConfiguration.java
git commit -m "fix(langchain4j): streaming timeout/retry, temperature fix, null bean fix, maxTokens"
```

---

### Task 20: Rename LangChain4j* classes to Langchain4j*

**Files:**
- Rename: `LangChain4jStructuredOutputClient.java` → `Langchain4jStructuredOutputClient.java`
- Rename: `LangChain4jToolCallingClient.java` → `Langchain4jToolCallingClient.java`
- Rename: `LangChain4jEmbeddingClient.java` → `Langchain4jEmbeddingClient.java`

- [ ] **Step 1: Rename LangChain4jStructuredOutputClient**

Rename file from `LangChain4jStructuredOutputClient.java` to `Langchain4jStructuredOutputClient.java`.

Update class declaration:
```java
public class Langchain4jStructuredOutputClient {
```

- [ ] **Step 2: Rename LangChain4jToolCallingClient**

Rename file from `LangChain4jToolCallingClient.java` to `Langchain4jToolCallingClient.java`.

Update class declaration:
```java
public class Langchain4jToolCallingClient {
```

- [ ] **Step 3: Rename LangChain4jEmbeddingClient**

Rename file from `LangChain4jEmbeddingClient.java` to `Langchain4jEmbeddingClient.java`.

Update class declaration:
```java
public class Langchain4jEmbeddingClient implements EmbeddingClient {
```

- [ ] **Step 4: Rename test files**

Rename corresponding test files:
- `LangChain4jStructuredOutputClientTest.java` → `Langchain4jStructuredOutputClientTest.java`
- `LangChain4jToolCallingClientTest.java` → `Langchain4jToolCallingClientTest.java`
- `LangChain4jEmbeddingClientTest.java` → `Langchain4jEmbeddingClientTest.java`

Update class names inside each test file accordingly.

- [ ] **Step 5: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-langchain4j:compileJava :libs-langchain4j:compileTestJava
```

- [ ] **Step 6: Commit**

```bash
git add -A libs-langchain4j/
git commit -m "refactor(langchain4j): rename LangChain4j* to Langchain4j* for naming consistency"
```

---

### Task 21: Extract buildMessages to Langchain4jMessages utility

**Files:**
- Create: `D:\ops-platform\internals\libs-java\libs-langchain4j\src\main\java\common\libs\langchain4j\client\Langchain4jMessages.java`
- Modify: `DefaultLangchain4jClient.java`
- Modify: `Langchain4jStructuredOutputClient.java` (already renamed in Task 20)
- Modify: `Langchain4jToolCallingClient.java` (already renamed in Task 20)

- [ ] **Step 1: Create Langchain4jMessages utility class**

Create new file `Langchain4jMessages.java`:

```java
package common.libs.langchain4j.client;

import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;

import java.util.ArrayList;
import java.util.List;

final class Langchain4jMessages {
    private Langchain4jMessages() {
    }

    static List<ChatMessage> build(String systemPrompt, String userPrompt) {
        List<ChatMessage> messages = new ArrayList<>();
        if (systemPrompt != null && !systemPrompt.isBlank()) {
            messages.add(SystemMessage.from(systemPrompt));
        }
        messages.add(UserMessage.from(userPrompt));
        return messages;
    }
}
```

- [ ] **Step 2: Update DefaultLangchain4jClient**

Remove the `buildMessages` static method (lines 77-84) and replace all calls with `Langchain4jMessages.build(...)`.

In `call()` (line 29): change `buildMessages(...)` → `Langchain4jMessages.build(...)`
In `callJson()` (line 42): same change
In `stream()` (line 54): same change

- [ ] **Step 3: Update Langchain4jStructuredOutputClient**

Change line 19 from:
```java
        List<ChatMessage> messages = DefaultLangchain4jClient.buildMessages(systemPrompt, userPrompt);
```
To:
```java
        List<ChatMessage> messages = Langchain4jMessages.build(systemPrompt, userPrompt);
```

- [ ] **Step 4: Update Langchain4jToolCallingClient**

Change line 37 from:
```java
        List<ChatMessage> messages = DefaultLangchain4jClient.buildMessages(systemPrompt, userPrompt);
```
To:
```java
        List<ChatMessage> messages = Langchain4jMessages.build(systemPrompt, userPrompt);
```

- [ ] **Step 5: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-langchain4j:compileJava
```

- [ ] **Step 6: Commit**

```bash
git add -A libs-langchain4j/
git commit -m "refactor(langchain4j): extract buildMessages to Langchain4jMessages utility"
```

---

### Task 22: Add tool execution exception handling

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-langchain4j\src\main\java\common\libs\langchain4j\client\Langchain4jToolCallingClient.java`

- [ ] **Step 1: Wrap executor.execute in try-catch**

Replace lines 55-63:

```java
            for (ToolExecutionRequest request : aiMessage.toolExecutionRequests()) {
                DefaultToolExecutor executor = executors.get(request.name());
                if (executor == null) {
                    throw new IllegalStateException("No executor found for tool: " + request.name());
                }
                String result;
                try {
                    result = executor.execute(request, null);
                } catch (Exception e) {
                    result = "Tool execution failed: " + e.getMessage();
                }
                calledToolNames.add(request.name());
                messages.add(ToolExecutionResultMessage.from(request, result));
            }
```

This feeds the error back to the LLM as a ToolExecutionResultMessage, allowing the LLM to decide the next step rather than aborting the entire loop.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-langchain4j:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-langchain4j/src/main/java/common/libs/langchain4j/client/Langchain4jToolCallingClient.java
git commit -m "fix(langchain4j): tool execution errors fed back to LLM instead of aborting"
```

---

### Task 23: Run libs-langchain4j tests

- [ ] **Step 1: Run all libs-langchain4j tests**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-langchain4j:test
```

Expected: All tests pass. Fix any failures.

- [ ] **Step 2: Commit any test fixes if needed**

---

## Phase 5: libs-docs (Excel)

### Task 24: Delete old excel/ package

**Files:**
- Delete: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel\` (entire directory)

- [ ] **Step 1: Delete old excel/ directory**

```bash
cd D:\ops-platform\internals\libs-java
rm -rf libs-docs/src/main/java/common/libs/util/excel/
```

This removes 9 files: Excel.java, ExcelConstants.java, ExcelExporter.java, ExcelExporterUtils.java, ExcelImporter.java, ExcelMetadata.java, ExcelUtils.java, InternalUtils.java, SheetHandler.java.

- [ ] **Step 2: Verify no references to old package**

```bash
cd D:\ops-platform\internals\libs-java && grep -r "common.libs.util.excel\." --include="*.java" libs-docs/
```

Expected: Only references to `common.libs.util.excel2.*` should remain.

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add -A libs-docs/
git commit -m "refactor(docs): delete old excel/ package, keep only excel2/"
```

---

### Task 25: Create typed exceptions for Excel

**Files:**
- Create: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\exception\ExcelExportException.java`
- Create: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\exception\ExcelImportException.java`

- [ ] **Step 1: Create ExcelExportException**

```java
package common.libs.util.excel2.exception;

public class ExcelExportException extends RuntimeException {
    public ExcelExportException(String message) {
        super(message);
    }

    public ExcelExportException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

- [ ] **Step 2: Create ExcelImportException**

```java
package common.libs.util.excel2.exception;

public class ExcelImportException extends RuntimeException {
    public ExcelImportException(String message) {
        super(message);
    }

    public ExcelImportException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

- [ ] **Step 3: Commit**

```bash
git add libs-docs/src/main/java/common/libs/util/excel2/exception/
git commit -m "feat(docs): add typed ExcelExportException and ExcelImportException"
```

---

### Task 26: Replace RuntimeException with typed exceptions in excel2

**Files:**
- Modify all files in `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\` that use `throw new RuntimeException(...)`

- [ ] **Step 1: Replace RuntimeException in export-related files**

In `adapter/TableExporter.java`:
- `"Failed to generate Excel data stream"` → `new ExcelExportException("Failed to generate Excel data stream", e)`
- `"Export format is required"` → `new ExcelExportException("Export format is required")`
- `"Unsupported export format: "` → `new ExcelExportException("Unsupported export format: " + format)`
- `"Failed to write Excel to file: "` → `new ExcelExportException("Failed to write Excel to file: " + path, e)`
- `"Failed to infer export format from null path"` → `new ExcelExportException("Failed to infer export format from null path")`
- `"Unsupported file extension..."` → `new ExcelExportException("Unsupported file extension, expected .xls or .xlsx: " + path)`

In `pipeline/ExportPipeline.java`:
- `"Excel export failed: class not specified"` → `new ExcelExportException(...)`
- `"Excel export failed: format not specified"` → `new ExcelExportException(...)`
- `"Generate Excel failed"` → `new ExcelExportException("Generate Excel failed", e)`
- `"Unsupported export format: "` → `new ExcelExportException(...)`
- `"Failed to access field: "` → `new ExcelExportException(...)`
- `"Failed to write Excel to output stream"` → `new ExcelExportException(...)`

In `pipeline/StreamExportPipeline.java`:
- Same pattern — replace all `RuntimeException` with `ExcelExportException`

- [ ] **Step 2: Replace RuntimeException in import-related files**

In `pipeline/ImportPipeline.java`:
- `"Template format invalid..."` → `new ExcelImportException(...)`
- `"Parse excel failed, clazz not specified"` → `new ExcelImportException(...)`
- `binding.fieldName + " is null in row "` → `new ExcelImportException(...)`

In `pipeline/TableImportPipeline.java`:
- `"Dynamic import failed: "` → `new ExcelImportException(...)`

In `pipeline/StreamImportPipeline.java`:
- All import-related RuntimeExceptions → `new ExcelImportException(...)`

In `facade/ExcelFacade.java`:
- `"Import config is required"` → `new ExcelImportException(...)`
- `"Import mode is required"` → `new ExcelImportException(...)`
- `"Import failed..."` → `new ExcelImportException(...)`
- `"inputStream is required for STREAM mode"` → `new ExcelImportException(...)`
- `"targetClass is required..."` → `new ExcelImportException(...)`

In `core/WorkbookSupport.java`:
- `"No input stream or workbook specified"` → `new ExcelImportException(...)`
- `"Workbook is null"` → `new ExcelImportException(...)`
- `"Sheet not found by name: "` → `new ExcelImportException(...)`
- `"Sheet index out of range: "` → `new ExcelImportException(...)`
- `"Workbook has no sheets"` → `new ExcelImportException(...)`

In `core/SheetHeaderResolver.java`:
- `"Can not determine header row number"` → `new ExcelImportException(...)`
- `"Parse header failed, row is null"` → `new ExcelImportException(...)`
- `"Parse header failed, no data"` → `new ExcelImportException(...)`

In `core/sax/RowMappingHandler.java`:
- `binding.fieldName + " is null in row "` → `new ExcelImportException(...)`

In `metadata/AnnotationMappingResolver.java`:
- Any RuntimeException → `new ExcelImportException(...)`

In `metadata/MappingValidator.java`:
- `"Duplicate colNum in mapping: "` → `new ExcelImportException(...)`
- `"Duplicate title in mapping: "` → `new ExcelImportException(...)`

Add imports to each modified file:
```java
import common.libs.util.excel2.exception.ExcelExportException;
// or
import common.libs.util.excel2.exception.ExcelImportException;
```

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add -A libs-docs/
git commit -m "refactor(docs): replace RuntimeException with typed Excel exceptions in excel2"
```

---

### Task 27: Fix DefaultStyleProvider thread safety

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\style\DefaultStyleProvider.java`

- [ ] **Step 1: Remove CellStyle cache fields**

Replace the entire file:

```java
package common.libs.util.excel2.style;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;

public class DefaultStyleProvider implements StyleProvider {

    @Override
    public CellStyle headerStyle(Workbook workbook) {
        return createHeaderStyle(workbook);
    }

    @Override
    public CellStyle dataStyle(Workbook workbook) {
        return createDataStyle(workbook);
    }

    private CellStyle createDataStyle(Workbook workbook) {
        CellStyle cellStyle = workbook.createCellStyle();
        cellStyle.setBorderBottom(BorderStyle.THIN);
        cellStyle.setBorderTop(BorderStyle.THIN);
        cellStyle.setBorderLeft(BorderStyle.THIN);
        cellStyle.setBorderRight(BorderStyle.THIN);
        return cellStyle;
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle cellStyle = createDataStyle(workbook);
        cellStyle.setFillForegroundColor(IndexedColors.GREY_50_PERCENT.getIndex());
        cellStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        cellStyle.setAlignment(HorizontalAlignment.GENERAL);
        cellStyle.setVerticalAlignment(VerticalAlignment.CENTER);

        Font font = workbook.createFont();
        font.setColor(IndexedColors.WHITE.getIndex());
        cellStyle.setFont(font);

        return cellStyle;
    }
}
```

Removed `headerStyle` and `dataStyle` instance fields. CellStyle is bound to a specific Workbook — caching across workbooks causes IllegalStateException.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-docs/src/main/java/common/libs/util/excel2/style/DefaultStyleProvider.java
git commit -m "fix(docs): DefaultStyleProvider creates fresh CellStyle per Workbook"
```

---

### Task 28: Fix DefaultValueCodec BigDecimal precision

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\codec\DefaultValueCodec.java`

- [ ] **Step 1: Fix encode path (line 32)**

Replace line 32:
```java
                return BigDecimal.valueOf(num.doubleValue()).toPlainString();
```
With:
```java
                return new BigDecimal(num.toString()).toPlainString();
```

- [ ] **Step 2: Fix decode path (line 76)**

Replace line 76:
```java
                return BigDecimal.valueOf(((Number) value).doubleValue());
```
With:
```java
                return new BigDecimal(value.toString());
```

These changes prevent precision loss when converting large numbers through `doubleValue()`.

- [ ] **Step 3: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 4: Commit**

```bash
git add libs-docs/src/main/java/common/libs/util/excel2/codec/DefaultValueCodec.java
git commit -m "fix(docs): BigDecimal precision loss via doubleValue() in DefaultValueCodec"
```

---

### Task 29: Fix MappingValidator empty loop

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\metadata\MappingValidator.java`

- [ ] **Step 1: Complete colNumByTitle validation loop**

Replace lines 36-40 (the empty loop):

```java
        for (Map.Entry<String, Integer> entry : colNumByTitle.entrySet()) {
            String title = entry.getKey();
            Integer colNum = entry.getValue();
            if (colNum == null) {
                continue;
            }
            // Find the field that maps to this title
            String expectedField = null;
            for (Map.Entry<String, String> te : titleByField.entrySet()) {
                if (title.equals(te.getValue())) {
                    expectedField = te.getKey();
                    break;
                }
            }
            if (expectedField == null) {
                throw new RuntimeException("colNumByTitle contains title '" + title + "' not found in titleByField");
            }
            Integer expectedCol = colNumByField.get(expectedField);
            if (expectedCol == null || !expectedCol.equals(colNum)) {
                throw new RuntimeException("colNumByTitle[" + title + "]=" + colNum
                    + " inconsistent with colNumByField[" + expectedField + "]=" + expectedCol);
            }
        }
```

Note: The RuntimeException here will be replaced by ExcelImportException in Task 26 (if that task is done first) or should be updated after Task 26 is complete.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-docs/src/main/java/common/libs/util/excel2/metadata/MappingValidator.java
git commit -m "fix(docs): complete MappingValidator colNumByTitle consistency check"
```

---

### Task 30: Remove Guava from BooleanCodec

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\libs-docs\src\main\java\common\libs\util\excel2\codec\BooleanCodec.java`

- [ ] **Step 1: Replace Guava Sets with Set.of**

Replace the entire file:

```java
package common.libs.util.excel2.codec;

import java.util.Set;

public final class BooleanCodec {
    private static final String Y = "Y";
    private static final String N = "N";

    private static final Set<String> TRUE_SET = Set.of("y", "yes", "true", "1");
    private static final Set<String> FALSE_SET = Set.of("n", "no", "false", "0");

    private BooleanCodec() {
    }

    public static String toExcelBoolStr(Boolean value) {
        if (value == null) {
            return null;
        }
        return value ? Y : N;
    }

    public static Boolean parseBoolean(String value) {
        if (value == null) {
            return null;
        }
        String lowerCase = value.trim().toLowerCase();
        if (TRUE_SET.contains(lowerCase)) {
            return true;
        } else if (FALSE_SET.contains(lowerCase)) {
            return false;
        } else {
            return null;
        }
    }
}
```

Removed `import com.google.common.collect.Sets` and replaced `Sets.newHashSet(...)` with `Set.of(...)`.

- [ ] **Step 2: Verify compilation**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:compileJava
```

- [ ] **Step 3: Commit**

```bash
git add libs-docs/src/main/java/common/libs/util/excel2/codec/BooleanCodec.java
git commit -m "refactor(docs): replace Guava Sets with Set.of in BooleanCodec"
```

---

### Task 31: Run libs-docs tests

- [ ] **Step 1: Run all libs-docs tests**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat :libs-docs:test
```

Expected: All tests pass. Fix any failures.

- [ ] **Step 2: Commit any test fixes if needed**

---

## Phase 6: Documentation

### Task 32: Update project documentation

**Files:**
- Modify: `D:\ops-platform\internals\libs-java\ARCHITECTURE.md`
- Modify: `D:\ops-platform\internals\libs-java\IMPLEMENTATION_SUMMARY.md`
- Modify: `D:\ops-platform\internals\libs-java\README.md`

- [ ] **Step 1: Update ARCHITECTURE.md**

- Change `libs-llm` → `libs-langchain4j`
- Verify `@EnableXXX` annotation list matches actual code
- Update module descriptions to reflect current state

- [ ] **Step 2: Rewrite IMPLEMENTATION_SUMMARY.md**

Rewrite to reflect the actual changes made in this refactoring:
- Build system: toolchain, security, dependency cleanup
- libs-jpa: null caching fix, ClassScanner fix, saveAll simplification, Conditions fast-fail, etc.
- libs-jdbc: dialect detection, findOne optimization
- libs-langchain4j: timeout/retry, temperature fix, null bean fix, naming unification
- libs-docs: old package deletion, thread safety, BigDecimal precision, typed exceptions

- [ ] **Step 3: Update README.md**

- Ensure tech stack mentions Java 25
- Update module list and descriptions
- Verify build instructions match new gradle.properties approach

- [ ] **Step 4: Commit**

```bash
git add ARCHITECTURE.md IMPLEMENTATION_SUMMARY.md README.md
git commit -m "docs: update project documentation to reflect optimization refactoring"
```

---

## Final Verification

- [ ] **Step 1: Full build and test**

```bash
cd D:\ops-platform\internals\libs-java && gradlew.bat build
```

Expected: BUILD SUCCESSFUL with all tests passing across all 13 modules.

- [ ] **Step 2: Verify no compilation warnings related to changes**

Review build output for deprecation warnings or unchecked warnings introduced by the changes.

- [ ] **Step 3: Final commit (if any remaining fixes)**

```bash
git add -A
git commit -m "fix: final verification fixes"
```
