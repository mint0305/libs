package common.libs.util;

import com.google.common.collect.Lists;
import com.google.common.collect.Maps;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Map 转换工具类。
 * 提供对象↔Map 转换、驼峰/下划线 key 转换、null 值过滤等能力。
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MapUtil {

    public static <T> Map<String, T> nonNullMap(Map<String, T> map) {
        if (map == null) {
            return Collections.emptyMap();
        }
        return map.entrySet()
            .stream()
            .filter(v -> v.getValue() != null)
            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    @SuppressWarnings("unchecked")
    public static <T> Map<String, T> fromJson(String json) {
        if (json == null || json.trim().isEmpty()) {
            return Collections.emptyMap();
        }
        return JsonUtil.fromJson(json, Map.class);
    }

    @SuppressWarnings("unchecked")
    public static <T> Map<String, T> toMapWithNull(Object obj) {
        if (obj == null) {
            return Maps.newHashMap();
        }
        if (obj instanceof Map) {
            return (Map<String, T>) obj;
        }
        return JsonUtil.convertWithNull(obj, HashMap.class);
    }

    @SuppressWarnings("unchecked")
    public static <T> Map<String, T> fromJson(Object obj) {
        if (obj == null) {
            return Maps.newHashMap();
        }
        if (obj instanceof Map) {
            return (Map<String, T>) obj;
        }
        return JsonUtil.convert(obj, HashMap.class);
    }

    public static <T> Map<String, T> toUnderlineMapWithNull(Object obj) {
        Map<String, T> map = toMapWithNull(obj);
        if (map == null) {
            return Collections.emptyMap();
        }
        Map<String, T> result = new HashMap<>();
        map.forEach((k, v) -> result.put(StringUtil.underline(k), v));
        return result;
    }

    public static <T> Map<String, T> toUnderlineMap(Object obj) {
        Map<String, T> map = fromJson(obj);
        if (map == null) {
            return Collections.emptyMap();
        }
        return map.entrySet().stream()
            .collect(Collectors.toMap(k -> StringUtil.underline(k.getKey()), Map.Entry::getValue));
    }

    public static <T> Map<String, T> fromUnderlineMap(Map<String, T> map) {
        if (map == null) {
            return Collections.emptyMap();
        }
        Map<String, T> resMap = new HashMap<>();
        map.forEach((k, v) -> resMap.put(StringUtil.hump(k), v));
        return resMap;
    }

    public static <T> T convertUnderlineMap(Map<String, ?> map, Class<T> clazz) {
        return JsonUtil.convert(fromUnderlineMap(map), clazz);
    }

    public static <T> List<T> convertUnderlineMapList(List<Map<String, ?>> map, Class<T> clazz) {
        if (map == null) {
            return Lists.newArrayList();
        }
        return map.stream()
            .map(v -> convertUnderlineMap(v, clazz))
            .collect(Collectors.toList());
    }

    public static <T> List<T> convertUnderlineMapListObj(List<Map<String, Object>> map, Class<T> clazz) {
        if (map == null) {
            return Lists.newArrayList();
        }
        return map.stream()
            .map(v -> convertUnderlineMap(v, clazz))
            .collect(Collectors.toList());
    }
}
