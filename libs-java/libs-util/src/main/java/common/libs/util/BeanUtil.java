package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.beans.BeanInfo;
import java.beans.Introspector;
import java.beans.PropertyDescriptor;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * JavaBean 内省工具类，基于 commons-beanutils 封装。
 * 提供属性名集合、属性类型等查询能力。
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BeanUtil {

    /**
     * 获取 JavaBean 的所有属性名（排除 "class" 属性）。
     */
    public static Set<String> getPropertyNames(Class<?> clazz) {
        try {
            BeanInfo beanInfo = Introspector.getBeanInfo(clazz);
            return Arrays.stream(beanInfo.getPropertyDescriptors())
                .map(PropertyDescriptor::getName)
                .filter(name -> !"class".equals(name))
                .collect(Collectors.toSet());
        } catch (Exception e) {
            throw new RuntimeException("Failed to get property names for " + clazz.getName(), e);
        }
    }

    /**
     * 获取指定属性的类型。属性不存在时返回 null。
     */
    public static Class<?> getPropertyType(Class<?> clazz, String propertyName) {
        try {
            BeanInfo beanInfo = Introspector.getBeanInfo(clazz);
            for (PropertyDescriptor pd : beanInfo.getPropertyDescriptors()) {
                if (pd.getName().equals(propertyName)) {
                    if (pd.getReadMethod() != null) {
                        return pd.getReadMethod().getReturnType();
                    }
                    if (pd.getWriteMethod() != null) {
                        return pd.getWriteMethod().getParameterTypes()[0];
                    }
                    return null;
                }
            }
            return null;
        } catch (Exception e) {
            throw new RuntimeException("Failed to get property type for " + clazz.getName() + "." + propertyName, e);
        }
    }
}
