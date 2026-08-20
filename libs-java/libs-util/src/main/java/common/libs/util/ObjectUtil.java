package common.libs.util;


import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;

/**
 * 对象处理工具类
 * 提供各种常用的对象处理方法
 */
public class ObjectUtil {
    /**
     * 如果第一个对象为null，则返回第二个对象；否则返回第一个对象
     * @param t 第一个对象
     * @param r 第二个对象
     * @param <T> 对象类型
     * @return 结果对象
     */
    public static <T> T or(T t, T r) {
        return t == null ? r : t;
    }

    /**
     * 如果对象不为null，则执行消费操作
     * @param value 待检查的对象
     * @param t 消费操作
     * @param <T> 对象类型
     */
    public static <T> void onNonNull(T value, Consumer<T> t) {
        if (value != null) {
            t.accept(value);
        }
    }

    /**
     * 如果对象满足条件，则执行消费操作
     * @param value 待检查的对象
     * @param predicate 条件判断
     * @param t 消费操作
     * @param <T> 对象类型
     */
    public static <T> void onCondition(T value, Predicate<T> predicate, Consumer<T> t) {
        if (value != null && predicate.test(value)) {
            t.accept(value);
        }
    }

    /**
     * 安全地应用函数到对象上，如果对象为null则返回null
     * @param value 输入对象
     * @param function 函数
     * @param <T> 输入对象类型
     * @param <R> 输出对象类型
     * @return 函数执行结果
     */
    public static <T, R> R safeApply(T value, Function<T, R> function) {
        if (value == null || function == null) {
            return null;
        }
        try {
            return function.apply(value);
        } catch (Exception e) {
            // 在发生异常时返回null而不是抛出异常
            return null;
        }
    }

    /**
     * 安全地获取对象的属性值，如果对象为null则返回默认值
     * @param value 输入对象
     * @param function 属性获取函数
     * @param defaultValue 默认值
     * @param <T> 输入对象类型
     * @param <R> 属性类型
     * @return 属性值或默认值
     */
    public static <T, R> R safeGet(T value, Function<T, R> function, R defaultValue) {
        if (value == null || function == null) {
            return defaultValue;
        }
        try {
            R result = function.apply(value);
            return result == null ? defaultValue : result;
        } catch (Exception e) {
            // 在发生异常时返回默认值而不是抛出异常
            return defaultValue;
        }
    }

    /**
     * 判断对象是否为null
     * @param value 待检查的对象
     * @param <T> 对象类型
     * @return 如果为null返回true，否则返回false
     */
    public static <T> boolean isNull(T value) {
        return value == null;
    }

    /**
     * 判断对象是否不为null
     * @param value 待检查的对象
     * @param <T> 对象类型
     * @return 如果不为null返回true，否则返回false
     */
    public static <T> boolean isNotNull(T value) {
        return value != null;
    }

    /**
     * 比较两个对象是否相等（包括null值处理）
     * @param a 第一个对象
     * @param b 第二个对象
     * @param <T> 对象类型
     * @return 如果相等返回true，否则返回false
     */
    public static <T> boolean equals(T a, T b) {
        if (a == b) {
            return true;
        }
        if (a == null || b == null) {
            return false;
        }
        return a.equals(b);
    }
}
