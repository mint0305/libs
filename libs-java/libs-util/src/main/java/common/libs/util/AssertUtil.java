package common.libs.util;


import java.util.Collection;
import java.util.Objects;
import java.util.function.BooleanSupplier;

/**
 * 通用断言工具类
 * 提供各种常用的断言方法，用于验证输入参数和业务逻辑条件
 */
public class AssertUtil {
    private AssertUtil() {
    }

    /**
     * 断言两个对象相等
     * @param a 第一个对象
     * @param b 第二个对象
     * @param msg 错误消息
     * @throws IllegalArgumentException 当两个对象不相等时抛出
     */
    public static <T> void assertEqual(T a, T b, String msg) {
        if (!Objects.equals(a, b)) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 开发环境快速失败断言
     * @param supplier 布尔值提供者
     * @param msg 错误消息
     * @throws IllegalStateException 当条件为真时抛出
     */
    public static void failFastDev(BooleanSupplier supplier, String msg) {
        if (supplier.getAsBoolean()) {
            throw new IllegalStateException(msg);
        }
    }

    /**
     * 断言对象不为null
     * @param obj 待检查的对象
     * @param msg 错误消息
     * @throws IllegalArgumentException 当对象为null时抛出
     */
    public static void notNull(Object obj, String msg) {
        if (obj == null) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言条件为真
     * @param condition 条件
     * @param msg 错误消息
     * @throws IllegalArgumentException 当条件为假时抛出
     */
    public static void assertTrue(boolean condition, String msg) {
        if (!condition) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言条件为假
     * @param condition 条件
     * @param msg 错误消息
     * @throws IllegalArgumentException 当条件为真时抛出
     */
    public static void assertFalse(boolean condition, String msg) {
        if (condition) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言集合不为空
     * @param collection 待检查的集合
     * @param msg 错误消息
     * @throws IllegalArgumentException 当集合为null或空时抛出
     */
    public static void notEmpty(Collection<?> collection, String msg) {
        if (collection == null || collection.isEmpty()) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言数组不为空
     * @param array 待检查的数组
     * @param msg 错误消息
     * @throws IllegalArgumentException 当数组为null或空时抛出
     */
    public static void assertArrayNotEmpty(Object[] array, String msg) {
        if (array == null || array.length == 0) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言字符串不为null或空白
     * @param str 待检查的字符串
     * @param msg 错误消息
     * @throws IllegalArgumentException 当字符串为null或空白时抛出
     */
    public static void notBlank(String str, String msg) {
        if (str == null || str.trim().isEmpty()) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言数字大于0
     * @param number 待检查的数字
     * @param msg 错误消息
     * @throws IllegalArgumentException 当数字小于等于0时抛出
     */
    public static void assertPositive(Number number, String msg) {
        if (number == null || number.doubleValue() <= 0) {
            throw new IllegalArgumentException(msg);
        }
    }

    /**
     * 断言数字大于等于0
     * @param number 待检查的数字
     * @param msg 错误消息
     * @throws IllegalArgumentException 当数字小于0时抛出
     */
    public static void assertNonNegative(Number number, String msg) {
        if (number == null || number.doubleValue() < 0) {
            throw new IllegalArgumentException(msg);
        }
    }

}
