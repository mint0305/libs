package common.libs.util;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

public class StringUtilTest {

    @Test
    public void testTailExclude() {
        // 测试正常的tailExclude方法
        assertEquals(Optional.of("file.txt"), StringUtil.tailExclude("/path/to/file.txt", "/"));
        assertEquals(Optional.of("file.txt"), StringUtil.tailExclude("path/to/file.txt", "/"));
        assertEquals(Optional.of("file.txt"), StringUtil.tailExclude("path/file.txt", "/"));

        // 测试异常情况
        assertEquals(Optional.empty(), StringUtil.tailExclude("file.txt", "/"));
        assertEquals(Optional.empty(), StringUtil.tailExclude(null, "/"));
    }

    @Test
    public void testJoinPath() {
        assertEquals("/a/b/c", StringUtil.joinPath("/a/", "b", "/c/"));
        assertEquals("a/b/c", StringUtil.joinPath("a", "b", "c"));
        assertEquals("", StringUtil.joinPath());
        assertEquals("", StringUtil.joinPath("", "", ""));
    }

    @Test
    public void testStrip() {
        assertEquals("test", StringUtil.strip("test", "/"));
        assertEquals("test", StringUtil.strip("/test/", "/"));
        assertEquals("test", StringUtil.strip("//test//", "/"));
        assertEquals("test", StringUtil.strip("test/", "/"));
        assertEquals("test", StringUtil.strip("/test", "/"));
    }

    @Test
    public void testIsNumber() {
        assertTrue(StringUtil.isNumber("123"));
        assertTrue(StringUtil.isNumber("123.45"));
        assertFalse(StringUtil.isNumber("abc"));
        assertFalse(StringUtil.isNumber(""));
        assertFalse(StringUtil.isNumber(null));
    }
}
