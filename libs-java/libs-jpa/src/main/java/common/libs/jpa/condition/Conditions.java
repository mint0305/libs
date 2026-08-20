package common.libs.jpa.condition;

import jakarta.persistence.criteria.Predicate;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.util.Collection;
import java.util.Collections;
import java.util.List;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Conditions {

    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\")
                    .replace("%", "\\%")
                    .replace("_", "\\_");
    }

    public static <E> Condition<E> eq(String field, Object value) {
        if (value == null) {
            throw new IllegalArgumentException("Conditions.eq(): value must not be null for field '" + field + "', use isNull() instead");
        }
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.equal(root.get(field), value));
    }

    public static <E> Condition<E> ne(String field, Object value) {
        if (value == null) {
            throw new IllegalArgumentException("Conditions.ne(): value must not be null for field '" + field + "', use isNotNull() instead");
        }
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.notEqual(root.get(field), value));
    }

    public static <E> Condition<E> like(String field, String value) {
        String escaped = escapeLike(value);
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.like(root.get(field), "%" + escaped + "%"));
    }

    public static <E> Condition<E> likeIgnoreCase(String field, String value) {
        String escaped = escapeLike(value.toLowerCase());
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.like(cb.lower(root.get(field)), "%" + escaped + "%"));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static <E> Condition<E> between(String field, Comparable<?> start, Comparable<?> end) {
        return new Condition<>(field, List.of(start, end),
            (root, q, cb) -> cb.between(root.get(field), (Comparable) start, (Comparable) end));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static <E> Condition<E> gt(String field, Comparable<?> value) {
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.greaterThan(root.get(field), (Comparable) value));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static <E> Condition<E> ge(String field, Comparable<?> value) {
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.greaterThanOrEqualTo(root.get(field), (Comparable) value));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static <E> Condition<E> lt(String field, Comparable<?> value) {
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.lessThan(root.get(field), (Comparable) value));
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static <E> Condition<E> le(String field, Comparable<?> value) {
        return new Condition<>(field, List.of(value),
            (root, q, cb) -> cb.lessThanOrEqualTo(root.get(field), (Comparable) value));
    }

    public static <E> Condition<E> in(String field, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            throw new IllegalArgumentException("Conditions.in(): values must not be empty for field '" + field + "'");
        }
        return new Condition<>(field, values,
            (root, q, cb) -> root.get(field).in(values));
    }

    public static <E> Condition<E> notIn(String field, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            throw new IllegalArgumentException("Conditions.notIn(): values must not be empty for field '" + field + "'");
        }
        return new Condition<>(field, values,
            (root, q, cb) -> cb.not(root.get(field).in(values)));
    }

    public static <E> Condition<E> isNull(String field) {
        return new Condition<>(field, Collections.emptyList(),
            (root, q, cb) -> cb.isNull(root.get(field)));
    }

    public static <E> Condition<E> isNotNull(String field) {
        return new Condition<>(field, Collections.emptyList(),
            (root, q, cb) -> cb.isNotNull(root.get(field)));
    }

    public static <E> Condition<E> isEmpty(String field) {
        return new Condition<>(field, Collections.emptyList(),
            (root, q, cb) -> cb.isEmpty(root.get(field)));
    }

    public static <E> Condition<E> isNotEmpty(String field) {
        return new Condition<>(field, Collections.emptyList(),
            (root, q, cb) -> cb.isNotEmpty(root.get(field)));
    }

    public static <E> Condition<E> and(List<Condition<E>> conditions) {
        return new Condition<>(null, Collections.emptyList(),
            (root, q, cb) -> cb.and(conditions.stream()
                .map(c -> c.predicate().apply(root, q, cb))
                .toArray(Predicate[]::new)));
    }

    public static <E> Condition<E> or(List<Condition<E>> conditions) {
        return new Condition<>(null, Collections.emptyList(),
            (root, q, cb) -> cb.or(conditions.stream()
                .map(c -> c.predicate().apply(root, q, cb))
                .toArray(Predicate[]::new)));
    }
}
