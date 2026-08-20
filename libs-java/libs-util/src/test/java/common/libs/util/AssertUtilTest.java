package common.libs.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class AssertUtilTest {

    @Test
    public void testNotEmpty() {
        assertDoesNotThrow(() -> AssertUtil.assertArrayNotEmpty(new String[]{"test"}, "Should not throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.notEmpty(null, "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertArrayNotEmpty(new String[]{}, "Should throw"));
    }

    @Test
    public void testAssertPositive() {
        assertDoesNotThrow(() -> AssertUtil.assertPositive(1, "Should not throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertPositive(-1, "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertPositive(0, "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertPositive(null, "Should throw"));
    }

    @Test
    public void testAssertNonNegative() {
        assertDoesNotThrow(() -> AssertUtil.assertNonNegative(1, "Should not throw"));
        assertDoesNotThrow(() -> AssertUtil.assertNonNegative(0, "Should not throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertNonNegative(-1, "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.assertNonNegative(null, "Should throw"));
    }

    @Test
    public void testNotBlank() {
        assertDoesNotThrow(() -> AssertUtil.notBlank("test", "Should not throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.notBlank(null, "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.notBlank("", "Should throw"));
        assertThrows(IllegalArgumentException.class, () -> AssertUtil.notBlank("   ", "Should throw"));
    }
}
