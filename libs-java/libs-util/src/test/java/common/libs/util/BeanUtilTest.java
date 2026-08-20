package common.libs.util;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class BeanUtilTest {

    @Test
    void getPropertyNamesExcludesClass() {
        Set<String> names = BeanUtil.getPropertyNames(BeanUtilTestEntity.class);
        assertTrue(names.contains("name"));
        assertTrue(names.contains("amount"));
        assertTrue(names.contains("enabled"));
        assertFalse(names.contains("class"));
    }

    @Test
    void getPropertyNamesIncludesBooleanIsGetter() {
        Set<String> names = BeanUtil.getPropertyNames(BeanUtilTestEntity.class);
        assertTrue(names.contains("enabled"));
    }

    @Test
    void getPropertyNamesIncludesInheritedProperties() {
        Set<String> names = BeanUtil.getPropertyNames(BeanUtilTestInheritedEntity.class);
        assertTrue(names.contains("name"));
        assertTrue(names.contains("amount"));
        assertTrue(names.contains("enabled"));
        assertTrue(names.contains("extra"));
    }

    @Test
    void getPropertyTypeReturnsCorrectType() {
        assertEquals(String.class, BeanUtil.getPropertyType(BeanUtilTestEntity.class, "name"));
        assertEquals(Integer.class, BeanUtil.getPropertyType(BeanUtilTestEntity.class, "amount"));
        assertEquals(boolean.class, BeanUtil.getPropertyType(BeanUtilTestEntity.class, "enabled"));
    }

    @Test
    void getPropertyTypeReturnsNullForNonExistentProperty() {
        assertNull(BeanUtil.getPropertyType(BeanUtilTestEntity.class, "nonExistent"));
    }
}
