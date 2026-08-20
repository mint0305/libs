package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.reflections.Reflections;

import java.lang.annotation.Annotation;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * 类扫描与实例化工具类。
 * 包含 org.reflections 扫描、泛型类型解析、反射实例化等能力。
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ClassScanner {

    // ==================== org.reflections 扫描 ====================

    public static Set<Class<?>> getTypesAnnotatedWith(String packageName, Class<? extends Annotation> clazz) {
        return new Reflections(packageName).getTypesAnnotatedWith(clazz);
    }

    public static Set<Class<?>> getTypesAnnotatedWith(Class<?> packageClass, Class<? extends Annotation> clazz) {
        return new Reflections(packageClass.getPackage().getName()).getTypesAnnotatedWith(clazz);
    }

    public static Set<Class<?>> getSubTypeOf(String packageName, Class<?> clazz) {
        return new Reflections(packageName).getSubTypesOf((Class<Object>) clazz);
    }

    // ==================== 泛型解析 ====================

    public static <T> Class<T> gaCls3(Class<?> subClass) {
        return nthGenericArgClass(subClass, 2);
    }

    public static <T> Class<T> gaCls2(Class<?> subClass) {
        return nthGenericArgClass(subClass, 1);
    }

    public static <T> Class<T> gaCls1(Class<?> subClass) {
        return nthGenericArgClass(subClass, 0);
    }

    public static <T> Class<T> nthGenericArgClass(Class<?> subClass, int index) {
        Type current = subClass.getGenericSuperclass();
        while (current != null) {
            if (current instanceof ParameterizedType pt) {
                Type[] args = pt.getActualTypeArguments();
                if (index < args.length && args[index] instanceof Class<?> cls) {
                    return (Class<T>) cls;
                }
                current = ((Class<?>) pt.getRawType()).getGenericSuperclass();
            } else if (current instanceof Class<?> cls) {
                current = cls.getGenericSuperclass();
            } else {
                break;
            }
        }
        throw new IllegalArgumentException(
            "Cannot resolve generic type at index " + index + " for class: " + subClass.getName());
    }

    // ==================== 实例化 ====================

    public static <E> Class<E> clazz(String className) {
        try {
            return (Class<E>) Class.forName(className);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static <T> T forName(String name, List<Class<?>> clazz, List<Object> args) {
        return newInstance(clazz(name), clazz, args);
    }

    public static <T> T forName(String name) {
        return forName(name, List.of());
    }

    public static <T> T forName(String name, Object args) {
        return forName(name, List.of(args));
    }

    public static <T> T forName(String name, List<Object> args) {
        return newInstance(clazz(name), args);
    }

    public static <E> E newInstance(String className, List<Class<?>> clazz, List<Object> args) {
        try {
            return newInstance(clazz(className), clazz, args);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static <E> E newInstance(Class<E> clazz, List<Class<?>> argCls, List<Object> args) {
        Class<?>[] array = argCls.toArray(Class[]::new);
        Object[] argsArr = args.toArray(Object[]::new);
        try {
            return clazz.getConstructor(array).newInstance(argsArr);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static <E> E newInstance(Class<E> clazz) {
        return newInstance(clazz, List.of());
    }

    @SuppressWarnings("unchecked")
    public static <E> E newInstance(Class<E> clazz, List<Object> args) {
        try {
            List array = args.stream()
                .peek(Objects::requireNonNull)
                .map(Object::getClass).toList();
            return (E) newInstance(clazz, array, args);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
