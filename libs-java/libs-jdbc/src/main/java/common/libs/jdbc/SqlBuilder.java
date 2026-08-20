package common.libs.jdbc;

import org.apache.commons.collections4.CollectionUtils;
import org.apache.commons.lang3.StringUtils;

import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import java.util.Objects;
import java.util.function.Predicate;

/**
 * Fluent SQL builder with named parameter support.
 *
 * <p>Not thread-safe. Each instance must be created and used within a single thread/request.</p>
 */
public class SqlBuilder {
    private static final String PARAM_HOLDER = "?";
    private final StringBuilder sql = new StringBuilder();
    private final Map<String, Object> params = new HashMap<>();

    public static SqlBuilder of(String... segments) {
        SqlBuilder builder = new SqlBuilder();
        Arrays.stream(segments).forEach(builder::appendSegment);
        return builder;
    }

    public SqlBuilder append(String segment, Object... values) {
        int paramCount = StringUtils.countMatches(segment, PARAM_HOLDER);
        if (values == null || paramCount != values.length) {
            throw new IllegalArgumentException("sql placeholder count does not match parameters");
        }
        Iterator<Object> iterator = Arrays.stream(values).iterator();
        while (segment.contains(PARAM_HOLDER)) {
            Object next = iterator.next();
            String key = "p" + params.size();
            segment = segment.replaceFirst("\\?", ":" + key);
            params.put(key, next);
        }
        return appendSegment(segment);
    }

    /**
     * Appends the segment only if ALL values are non-null.
     * For single-value checks, use {@link #appendIfNotBlank} or {@link #appendIfNotEmpty} instead.
     */
    public SqlBuilder appendIfNotNull(String segment, Object... values) {
        return appendIf(segment, Objects::nonNull, values);
    }

    public SqlBuilder appendIfNotBlank(String segment, String value) {
        if (StringUtils.isBlank(value)) {
            return this;
        }
        return append(segment, "%" + value.trim() + "%");
    }

    public SqlBuilder appendIfNotEmpty(String segment, Collection<?> value) {
        if (CollectionUtils.isEmpty(value)) {
            return this;
        }
        return append(segment, value);
    }

    public Map<String, Object> params() {
        return Map.copyOf(params);
    }

    @SafeVarargs
    private final <T> SqlBuilder appendIf(String segment, Predicate<T> predicate, T... values) {
        if (Arrays.stream(values).allMatch(predicate)) {
            return append(segment, values);
        }
        return this;
    }

    private SqlBuilder appendSegment(String segment) {
        sql.append(segment.trim()).append(' ');
        return this;
    }

    @Override
    public String toString() {
        return sql.toString();
    }
}
