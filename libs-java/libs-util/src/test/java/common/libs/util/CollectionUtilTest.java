package common.libs.util;

import org.junit.jupiter.api.Test;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

public class CollectionUtilTest {

    @Test
    public void testContains() {
        List<String> list = Arrays.asList("a", "b", "c");
        assertTrue(CollectionUtil.contains(list, "a"));
        assertFalse(CollectionUtil.contains(list, "d"));
        assertFalse(CollectionUtil.contains(null, "a"));
    }

    @Test
    public void testSize() {
        List<String> list = Arrays.asList("a", "b", "c");
        assertEquals(3, CollectionUtil.size(list));
        assertEquals(0, CollectionUtil.size(null));
    }

    @Test
    public void testIsEmpty() {
        List<String> list = Arrays.asList("a", "b", "c");
        assertFalse(CollectionUtil.isEmpty(list));
        assertTrue(CollectionUtil.isEmpty(Collections.emptyList()));
        assertTrue(CollectionUtil.isEmpty(null));
    }

    @Test
    public void testIsNotEmpty() {
        List<String> list = Arrays.asList("a", "b", "c");
        assertTrue(CollectionUtil.isNotEmpty(list));
        assertFalse(CollectionUtil.isNotEmpty(Collections.emptyList()));
        assertFalse(CollectionUtil.isNotEmpty(null));
    }

    @Test
    public void testIsNullOrEmpty() {
        assertTrue(CollectionUtil.isNullOrEmpty(null));
        assertTrue(CollectionUtil.isNullOrEmpty(Collections.emptyList()));
        assertFalse(CollectionUtil.isNullOrEmpty(Arrays.asList("a")));
    }

    @Test
    public void testOnlyFirstReturnsDifference() {
        List<String> first = Arrays.asList("a", "b", "c");
        List<String> second = Arrays.asList("b", "d");
        List<String> result = CollectionUtil.onlyFirst(first, second);
        assertEquals(Arrays.asList("a", "c"), result);
    }

    @Test
    public void testOnlyFirstWithNullSecond() {
        List<String> first = Arrays.asList("a", "b");
        List<String> result = CollectionUtil.onlyFirst(first, null);
        assertEquals(first, result);
    }
}
