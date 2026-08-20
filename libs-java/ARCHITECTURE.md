# Common Libraries Architecture

## Overview

The common-libs are organized into a three-layer architecture to optimize JAR size and dependency management:

```
Layer 0: libs-model          (Pure types, zero framework dependencies)
Layer 1: libs-*              (Domain-specific libraries with @EnableXXX annotations)
Layer 2: libs-starter        (Umbrella package with cross-module integration)
```

## Module Descriptions

### Layer 0: Foundation
- **libs-model**: Pure POJOs, DTOs, and type definitions. Zero framework dependencies.
  - Includes shared pagination types such as `AppPageParam` and `AppPageResult`.

### Layer 1: Domain Libraries
Each module provides its own `@EnableXXX` annotation for selective activation:

- **libs-web**: MVC infrastructure, exception handling, request context
  - `@EnableAppMvc` - MVC configuration and filters
  - `@EnableCanonicalExceptionHandling` - Standardized exception handling
  
- **libs-util**: General utilities (string, collection, JSON, etc.)
  - No `@Enable` annotation (stateless utilities)
  
- **libs-docs**: Document processing (Excel import/export)
  - No `@Enable` annotation (stateless utilities)
  
- **libs-jpa**: JPA/Hibernate infrastructure
  - `@EnableAppJpa` - JPA repositories, auditing, entity scanning, JPA hooks
  - Provides `BaseJpaEntity` as an optional mapped-superclass template, not a required entity contract
  - Soft delete is application-owned; libs-jpa provides hooks but does not auto-register a default soft-delete implementation.

- **libs-jdbc**: JDBC/native SQL infrastructure
  - `@EnableAppJdbc` - SQL builder, JDBC query manager, dialect-aware pagination
  - Use for report-style SQL, read-only projections, and complex queries that do not fit Criteria/JPA
  
- **libs-oauth2**: OAuth2 authentication
  - `@EnableOAuth2Login` - OAuth2 login flow and interceptors
  
- **libs-rbac**: Role-based access control
  - `@EnableRbac` - Permission checking and interceptors
  
- **libs-mail**: Email sending
  - `@EnableAppMail` - Mail configuration and sender
  
- **libs-langchain4j**: AI/LLM integration via LangChain4j
  - `@EnableLangchain4j` - LangChain4j client configuration

### Layer 2: Starter
- **libs-starter**: Aggregates all modules with cross-module integration
  - Uses `compileOnly` for workspace dependencies (apps must explicitly declare what they need)
  - Provides automatic cross-module integration (e.g., Excel + MVC)

## Usage Patterns

### Pattern 1: Selective Modules (Recommended)

For apps that want precise control over dependencies:

```java
// build.gradle
dependencies {
    implementation 'com.yourorg:libs-web:1.0.0'
    implementation 'com.yourorg:libs-jpa:1.0.0'
    implementation 'com.yourorg:libs-oauth2:1.0.0'
}

// Application.java
@SpringBootApplication
@EnableAppMvc
@EnableCanonicalExceptionHandling
@EnableAppJpa
@EnableOAuth2Login
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
```

**Benefits:**
- Minimal JAR size (only what you need)
- Explicit dependency declaration
- Clear technology stack visibility

### Pattern 2: Starter with Explicit Modules

For apps that want starter's cross-module integration but explicit module control:

```java
// build.gradle
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    
    // Explicitly declare modules you need
    implementation 'com.yourorg:libs-web:1.0.0'
    implementation 'com.yourorg:libs-jpa:1.0.0'
    implementation 'com.yourorg:libs-docs:1.0.0'  // For Excel
}

// Application.java
@SpringBootApplication
@EnableAppMvc
@EnableAppJpa
public class Application {
    // Cross-module integrations auto-activate when multiple modules are present
}
```

**Benefits:**
- Automatic cross-module integration
- Explicit module control
- Starter's convenience features

### Pattern 3: Starter Only (Not Recommended)

```java
// build.gradle
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    // Missing explicit module declarations!
}
```

⚠️ **Warning:** This pattern is NOT recommended because:
- `compileOnly` dependencies won't be included at runtime
- You'll get `ClassNotFoundException` at runtime
- You lose control over your technology stack

## Cross-Module Integration

libs-starter provides automatic cross-module integration when multiple modules are present:

### Excel + MVC Integration
When both `libs-docs` (Excel) and `libs-web` (MVC) are on the classpath, starter automatically configures:
- Excel export response handlers
- Excel import request converters
- MVC-friendly Excel utilities

This integration is automatic and requires no additional configuration.

## Migration Guide

### From Old Architecture

If you were previously using `libs-starter` with `api` dependencies:

**Before:**
```java
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    // All modules were transitively included
}
```

**After:**
```java
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    
    // Explicitly declare modules you need
    implementation 'com.yourorg:libs-web:1.0.0'
    implementation 'com.yourorg:libs-jpa:1.0.0'
    // ... other modules
}

// Add @EnableXXX annotations to your application class
@EnableAppMvc
@EnableAppJpa
```

### Identifying Required Modules

To determine which modules your app needs:

1. **Check imports**: Search for `common.libs.*` imports in your code
2. **Check usage**: Identify which utilities/configurations you use
3. **Start minimal**: Begin with only the modules you know you need
4. **Add incrementally**: Add modules as compilation errors reveal missing dependencies

## Best Practices

1. **Always use selective imports**: Declare only the modules you need
2. **Use @Enable annotations**: Activate features explicitly for clarity
3. **Prefer Pattern 1 or 2**: Avoid Pattern 3 (starter-only)
4. **Review dependencies**: Periodically audit your module usage
5. **Document choices**: Comment why certain modules are included

## Troubleshooting

### ClassNotFoundException at Runtime
**Problem:** App compiles but fails at runtime with missing class errors.

**Solution:** You're using `libs-starter` without explicit module declarations. Add the missing modules:
```java
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    implementation 'com.yourorg:libs-web:1.0.0'  // Add missing module
}
```

### @Enable Annotation Not Found
**Problem:** Can't find `@EnableAppMvc` or other enable annotations.

**Solution:** Add the corresponding module to your dependencies:
```java
dependencies {
    implementation 'com.yourorg:libs-web:1.0.0'  // Provides @EnableAppMvc
}
```

### Cross-Module Integration Not Working
**Problem:** Expected automatic integration but it's not activating.

**Solution:** Ensure all required modules are on the classpath:
```java
dependencies {
    implementation 'com.yourorg:libs-starter:1.0.0'
    implementation 'com.yourorg:libs-docs:1.0.0'  // Excel
    implementation 'com.yourorg:libs-web:1.0.0'   // MVC
    // Cross-module integration will auto-activate
}
```
