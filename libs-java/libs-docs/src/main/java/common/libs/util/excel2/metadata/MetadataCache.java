package common.libs.util.excel2.metadata;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public final class MetadataCache {

    private static final Map<String, ExcelMapping> CACHE = new ConcurrentHashMap<>();
    private static final AnnotationMappingResolver RESOLVER = new AnnotationMappingResolver();

    private MetadataCache() {
    }

    public static ExcelMapping getOrCreate(Class<?> clazz, MappingMode mode) {
        String key = clazz.getName() + "::" + mode.name();
        return CACHE.computeIfAbsent(key, k -> RESOLVER.resolve(clazz, mode));
    }

    public static void clearCache() {
        CACHE.clear();
    }
}
