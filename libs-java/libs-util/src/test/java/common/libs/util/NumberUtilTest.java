package common.libs.util;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

public class NumberUtilTest {

    @Test
    public void testPercentage() {
        assertEquals("50.00%", NumberUtil.percentage(1, 2));
        assertEquals("33.33%", NumberUtil.percentage(1, 3, 2));
        assertEquals("0.00%", NumberUtil.percentage(0, 2));
        assertEquals("0.00%", NumberUtil.percentage(1, 0));
    }

    @Test
    public void testIsPositive() {
        assertTrue(NumberUtil.isPositive(1));
        assertFalse(NumberUtil.isPositive(-1));
        assertFalse(NumberUtil.isPositive(0));
        assertFalse(NumberUtil.isPositive(null));
    }

    @Test
    public void testIsNegative() {
        assertFalse(NumberUtil.isNegative(1));
        assertTrue(NumberUtil.isNegative(-1));
        assertFalse(NumberUtil.isNegative(0));
        assertFalse(NumberUtil.isNegative(null));
    }

    @Test
    public void testAbs() {
        assertEquals(BigDecimal.ZERO, NumberUtil.abs(null));
        assertEquals(BigDecimal.valueOf(5), NumberUtil.abs(-5));
        assertEquals(BigDecimal.valueOf(5), NumberUtil.abs(5));
    }
}
