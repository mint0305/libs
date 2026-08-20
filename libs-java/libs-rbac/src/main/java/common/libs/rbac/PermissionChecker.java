package common.libs.rbac;

/**
 * Pluggable permission checker interface.
 * Services implement this to provide their own permission model (DB-based, policy engine, etc).
 */
public interface PermissionChecker {
    boolean hasPermission(String subject, String permissionCode);
}
