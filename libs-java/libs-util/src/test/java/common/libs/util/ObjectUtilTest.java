package common.libs.util;

import org.junit.jupiter.api.Test;

import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.*;

public class ObjectUtilTest {

    @Test
    public void testOnCondition() {
        // 测试条件为true的情况
        final boolean[] flag = {false};
        ObjectUtil.onCondition("test", s -> s.equals("test"), s -> flag[0] = true);
        assertTrue(flag[0]);

        // 测试条件为false的情况
        flag[0] = false;
        ObjectUtil.onCondition("test", s -> s.equals("other"), s -> flag[0] = true);
        assertFalse(flag[0]);

        // 测试null值的情况
        ObjectUtil.onCondition(null, s -> true, s -> fail("Should not be called"));
    }

    @Test
    public void testSafeApply() {
        Function<String, Integer> lengthFunc = String::length;
        assertEquals(Integer.valueOf(4), ObjectUtil.safeApply("test", lengthFunc));
        assertNull(ObjectUtil.safeApply(null, lengthFunc));
        assertNull(ObjectUtil.safeApply("test", null));
        
        // 测试异常情况
        Function<String, Integer> badFunc = s -> {
            throw new RuntimeException("Test exception");
        };
        assertNull(ObjectUtil.safeApply("test", badFunc));
    }

    @Test
    public void testSafeGet() {
        Person person = new Person("John", 25);
        assertEquals("John", ObjectUtil.safeGet(person, Person::getName, "default"));
        assertEquals("default", ObjectUtil.safeGet(null, Person::getName, "default"));
        assertEquals("default", ObjectUtil.safeGet(person, p -> null, "default"));
        
        // 测试异常情况
        Function<Person, String> badFunc = p -> {
            throw new RuntimeException("Test exception");
        };
        assertEquals("default", ObjectUtil.safeGet(person, badFunc, "default"));
    }

    @Test
    public void testEquals() {
        assertTrue(ObjectUtil.equals("test", "test"));
        assertFalse(ObjectUtil.equals("test", "other"));
        assertFalse(ObjectUtil.equals("test", null));
        assertFalse(ObjectUtil.equals(null, "test"));
        assertTrue(ObjectUtil.equals(null, null));
    }

    // 测试用的内部类
    private static class Person {
        private final String name;
        private final int age;

        public Person(String name, int age) {
            this.name = name;
            this.age = age;
        }

        public String getName() {
            return name;
        }

        public int getAge() {
            return age;
        }
    }
}
