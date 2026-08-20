package common.libs.rbac;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PermissionCheckerTest {
    @Test
    void interfaceCanBeImplemented() {
        PermissionChecker checker = (email, code) -> "admin@test.com".equals(email);
        assertTrue(checker.hasPermission("admin@test.com", "read"));
        assertFalse(checker.hasPermission("user@test.com", "read"));
    }
}
