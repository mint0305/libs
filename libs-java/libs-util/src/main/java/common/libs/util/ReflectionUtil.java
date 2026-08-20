package common.libs.util;

import common.libs.util.model.SerializableFunction;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.beans.Introspector;
import java.lang.annotation.Annotation;
import java.lang.invoke.SerializedLambda;
import java.lang.reflect.*;
import java.util.Arrays;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * 基于方法引用的反射工具类。
 * 负责 SerializableFunction（方法引用）→ 字段名/Field 的解析，以及 Field 级别的反射操作。
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class ReflectionUtil {

    public static final String WRITE_REPLACE = "writeReplace";

    private static final Map<SerializableFunction<?, ?>, Field> fieldCache = new ConcurrentHashMap<>();
    private static final Map<SerializableFunction<?, ?>, String> fieldNameCache = new ConcurrentHashMap<>();

    // ==================== 方法引用 → 字段名 ====================

    public static <T, R> String getFieldName(SerializableFunction<T, R> function) {
        return fieldNameCache.computeIfAbsent(function, ReflectionUtil::findFieldName);
    }

    public static String getMethodName(SerializableFunction<?, ?> function) {
        try {
            Method method = function.getClass().getDeclaredMethod(WRITE_REPLACE);
            method.setAccessible(true);
            SerializedLambda serializedLambda = (SerializedLambda) method.invoke(function);
            return serializedLambda.getImplMethodName();
        } catch (NoSuchMethodException | IllegalAccessException | InvocationTargetException e) {
            throw new RuntimeException("获取方法名失败");
        }
    }

    public static String findFieldName(SerializableFunction<?, ?> function) {
        try {
            String fieldName;
            Method method = function.getClass().getDeclaredMethod(WRITE_REPLACE);
            method.setAccessible(true);
            SerializedLambda serializedLambda = (SerializedLambda) method.invoke(function);
            String implMethodName = serializedLambda.getImplMethodName();
            if (implMethodName.startsWith("get") && implMethodName.length() > 3) {
                fieldName = Introspector.decapitalize(implMethodName.substring(3));
            } else if (implMethodName.startsWith("is") && implMethodName.length() > 2) {
                fieldName = Introspector.decapitalize(implMethodName.substring(2));
            } else if (implMethodName.startsWith("lambda$")) {
                throw new IllegalArgumentException("SerializableFunction不能传递lambda表达式,只能使用方法引用");
            } else {
                throw new IllegalArgumentException(implMethodName + "不是Getter方法引用");
            }
            return fieldName;
        } catch (Exception e) {
            throw new RuntimeException("failed to parse field name");
        }
    }

    // ==================== 方法引用 → Field ====================

    public static Field getField(SerializableFunction<?, ?> function) {
        return fieldCache.computeIfAbsent(function, ReflectionUtil::findField);
    }

    public static Field findField(SerializableFunction<?, ?> function) {
        Field field = null;
        String fieldName = null;
        try {
            Method method = function.getClass().getDeclaredMethod(WRITE_REPLACE);
            method.setAccessible(true);
            SerializedLambda serializedLambda = (SerializedLambda) method.invoke(function);
            String implMethodName = serializedLambda.getImplMethodName();
            if (implMethodName.startsWith("get") && implMethodName.length() > 3) {
                fieldName = Introspector.decapitalize(implMethodName.substring(3));
            } else if (implMethodName.startsWith("is") && implMethodName.length() > 2) {
                fieldName = Introspector.decapitalize(implMethodName.substring(2));
            } else if (implMethodName.startsWith("lambda$")) {
                throw new IllegalArgumentException("SerializableFunction不能传递lambda表达式,只能使用方法引用");

            } else {
                throw new IllegalArgumentException(implMethodName + "不是Getter方法引用");
            }
            String declaredClass = serializedLambda.getImplClass().replace("/", ".");
            Class<?> aClass = Class.forName(declaredClass, false, ReflectionUtil.class.getClassLoader());

            field = aClass.getDeclaredField(fieldName);

        } catch (Exception e) {
            throw new RuntimeException("failed to find field");
        }
        if (field != null) {
            return field;
        }
        throw new NoSuchFieldError(fieldName);
    }

    // ==================== Field 操作 ====================

    public static <E, V> void setProperty(SerializableFunction<E, V> prop, E e, V value) {
        if (e == null) {
            return;
        }
        String fieldName = getFieldName(prop);
        setField(fieldName, e, value);
    }

    public static void setField(String fieldName, Object e, Object value) {
        try {
            Field declaredField = e.getClass().getDeclaredField(fieldName);
            declaredField.setAccessible(true);
            declaredField.set(e, value);
        } catch (Exception ex) {
            throw new RuntimeException(ex);
        }
    }

    // ==================== 注解字段扫描 ====================

    public static <T extends Annotation> Map<Field, T> getFieldsAnnotatedWith(Class<?> typeClass, Class<T> annoClass) {
        return Arrays.stream(typeClass.getDeclaredFields())
                .map(v -> new Object[]{v, v.getAnnotation(annoClass)})
                .filter(v -> v[1] != null)
                .collect(Collectors.toMap(v -> (Field) v[0], v -> (T) v[1]));
    }

    public static <T extends Annotation> Map<String, T> getFieldNamesAnnotatedWith(Class<?> typeClass, Class<T> annoClass) {
        return getFieldsAnnotatedWith(typeClass, annoClass)
                .entrySet()
                .stream()
                .collect(Collectors.toMap(v -> v.getKey().getName(), Map.Entry::getValue));
    }
}
