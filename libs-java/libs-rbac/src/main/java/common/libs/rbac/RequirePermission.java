package common.libs.rbac;

import java.lang.annotation.*;

/**
 * Marks a controller method as requiring the specified permission.
 * Must be used after OAuth2 authentication (SessionContext must have email).
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequirePermission {
    String value();
}
