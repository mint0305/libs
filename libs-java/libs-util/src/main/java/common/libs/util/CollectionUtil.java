package common.libs.util;

import com.google.common.collect.Lists;
import common.libs.util.model.SerializableFunction;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.apache.commons.collections4.CollectionUtils;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * 集合操作工具类
 * 提供各种常用的集合操作方法，简化集合处理逻辑
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class CollectionUtil {

    /**
     * 检查集合是否为null或空
     * @param collection 集合
     * @param <T> 元素类型
     * @return 如果为null或空返回true，否则返回false
     */
    public static <T> boolean isNullOrEmpty(Collection<T> collection) {
        return collection == null || collection.isEmpty();
    }

    /**
     * 获取数组的最后一个元素
     * @param arr 数组
     * @param <T> 元素类型
     * @return 最后一个元素，如果数组为空则返回null
     */
    public static <T> T last(T[] arr) {
        return last(Lists.newArrayList(arr));
    }

    /**
     * 连接多个集合
     * @param c 要连接的集合数组
     * @param <T> 元素类型
     * @return 连接后的列表
     */
    @SafeVarargs
    public static <T> List<T> concat(Collection<T>... c) {
        List<T> l = Lists.newArrayList();
        if (c != null) {
            for (Collection<T> ts : c) {
                if (CollectionUtils.isNotEmpty(ts)) {
                    l.addAll(ts);
                }
            }
        }
        return l;
    }

    /**
     * 获取列表的最后一个元素
     * @param arr 列表
     * @param <T> 元素类型
     * @return 最后一个元素，如果列表为空则返回null
     */
    public static <T> T last(List<T> arr) {
        if (arr == null || arr.isEmpty()) {
            return null;
        }
        return arr.get(arr.size() - 1);
    }

    /**
     * 将集合转换为Map
     * @param collection 集合
     * @param string 映射函数，用于生成key
     * @param <T> 集合元素类型
     * @return 转换后的Map
     */
    public static <T> Map<String, T> toMap(Collection<T> collection, Function<T, String> string) {
        if (collection == null) {
            return Collections.emptyMap();
        }
        return collection.stream().collect(Collectors.toMap(string, Function.identity()));
    }

    /**
     * 获取第一个集合中有但第二个集合中没有的元素
     * @param first 第一个集合
     * @param second 第二个集合
     * @param func 用于比较的函数
     * @param <T> 元素类型
     * @param <V> 比较值类型
     * @return 符合条件的元素列表
     */
    // return elements in the first collection and not in the second
    public static <T, V> List<T> onlyFirst(Collection<T> first, Collection<T> second, SerializableFunction<T, V> func) {
        if (first == null) {
            return Lists.newArrayList();
        }
        if (second == null) {
            return Lists.newArrayList(first);
        }
        Set<V> collect = second.stream().map(func).collect(Collectors.toSet());
        return first.stream()
                .filter(v -> !collect.contains(func.apply(v)))
                .collect(Collectors.toList());
    }

    /**
     * 将字符串数组转换为Set
     * @param arr 字符串数组
     * @return 转换后的Set
     */
    public static Set<String> toSet(String[] arr) {
        if (arr == null) {
            return Collections.emptySet();
        }
        return Arrays.stream(arr).collect(Collectors.toSet());
    }

    /**
     * 将Iterable转换为List
     * @param arr Iterable对象
     * @param <T> 元素类型
     * @return 转换后的List
     */
    public static <T> List<T> toList(Iterable<T> arr) {
        if (arr == null) {
            return Lists.newArrayList();
        }
        List<T> list = Lists.newArrayList();
        arr.forEach(list::add);
        return list;
    }

    /**
     * 将Iterable转换为Stream
     * @param arr Iterable对象
     * @param <T> 元素类型
     * @return 转换后的Stream
     */
    public static <T> Stream<T> toStream(Iterable<T> arr) {
        if (arr == null) {
            return Stream.empty();
        }
        List<T> list = Lists.newArrayList();
        arr.forEach(list::add);
        return list.stream();
    }

    /**
     * 将字符串数组转换为List
     * @param arr 字符串数组
     * @return 转换后的List
     */
    public static List<String> toList(String[] arr) {
        if (arr == null) {
            return Lists.newArrayList();
        }
        return Arrays.stream(arr).collect(Collectors.toList());
    }

    /**
     * 创建包含多个集合的列表
     * @param elements 要包含的集合数组
     * @param <T> 元素类型
     * @return 包含所有元素的列表
     */
    @SafeVarargs
    public static <T> List<T> list(Collection<T>... elements) {
        List<T> objects = Lists.newArrayList();
        add(objects, elements);
        return objects;
    }

    /**
     * 向目标集合添加多个集合的元素
     * @param to 目标集合
     * @param elements 要添加的集合数组
     * @param <T> 元素类型
     */
    @SafeVarargs
    public static <T> void add(Collection<T> to, Collection<T>... elements) {
        if (elements == null) {
            return;
        }
        for (var e : elements) {
            if (CollectionUtils.isNotEmpty(e)) {
                add(to, e);
            }
        }
    }

    /**
     * 向目标集合添加元素
     * @param to 目标集合
     * @param elements 要添加的元素集合
     * @param <T> 元素类型
     */
    public static <T> void add(Collection<T> to, Collection<T> elements) {
        if (CollectionUtils.isNotEmpty(elements)) {
            to.addAll(elements);
        }
    }

    /**
     * 过滤掉null值
     * @param values 要过滤的值数组
     * @param <T> 值类型
     * @return 过滤后的列表
     */
    @SafeVarargs
    public static <T> List<T> filterBlank(T... values) {
        if (values == null) {
            return Lists.newArrayList();
        }
        return Arrays
                .stream(values)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    /**
     * 获取第一个集合中有但第二个集合中没有的元素（默认比较元素本身）
     * @param first 第一个集合
     * @param second 第二个集合
     * @param <T> 元素类型
     * @return 符合条件的元素列表
     */
    public static <T> List<T> onlyFirst(Collection<T> first, Collection<T> second) {
        return onlyFirst(first, second, v -> v);
    }

    /**
     * 安全地将集合转换为List（避免null值导致的异常）
     * @param collection 输入集合
     * @param <T> 元素类型
     * @return 转换后的List，如果输入为null则返回空列表
     */
    public static <T> List<T> safeToList(Collection<T> collection) {
        if (collection == null) {
            return Lists.newArrayList();
        }
        return Lists.newArrayList(collection);
    }

    /**
     * 安全地过滤集合中的null值
     * @param collection 输入集合
     * @param <T> 元素类型
     * @return 过滤null值后的列表
     */
    public static <T> List<T> filterNotNull(Collection<T> collection) {
        if (collection == null) {
            return Lists.newArrayList();
        }
        return collection.stream().filter(Objects::nonNull).collect(Collectors.toList());
    }

    /**
     * 合并多个集合
     * @param collections 要合并的集合数组
     * @param <T> 元素类型
     * @return 合并后的列表
     */
    public static <T> List<T> merge(Collection<T>... collections) {
        List<T> result = Lists.newArrayList();
        if (collections != null) {
            for (Collection<T> collection : collections) {
                if (collection != null) {
                    result.addAll(collection);
                }
            }
        }
        return result;
    }

    /**
     * 判断集合是否包含指定元素
     * @param collection 集合
     * @param element 要查找的元素
     * @param <T> 元素类型
     * @return 如果包含返回true，否则返回false
     */
    public static <T> boolean contains(Collection<T> collection, T element) {
        if (collection == null) {
            return false;
        }
        return collection.contains(element);
    }

    /**
     * 获取集合大小，如果集合为null则返回0
     * @param collection 集合
     * @param <T> 元素类型
     * @return 集合大小
     */
    public static <T> int size(Collection<T> collection) {
        if (collection == null) {
            return 0;
        }
        return collection.size();
    }

    /**
     * 判断集合是否为空（null或空）
     * @param collection 集合
     * @param <T> 元素类型
     * @return 如果为空返回true，否则返回false
     */
    public static <T> boolean isEmpty(Collection<T> collection) {
        return collection == null || collection.isEmpty();
    }

    /**
     * 判断集合是否非空
     * @param collection 集合
     * @param <T> 元素类型
     * @return 如果非空返回true，否则返回false
     */
    public static <T> boolean isNotEmpty(Collection<T> collection) {
        return collection != null && !collection.isEmpty();
    }

}
