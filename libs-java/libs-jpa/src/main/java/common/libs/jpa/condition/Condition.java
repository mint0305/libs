package common.libs.jpa.condition;

import java.util.Collection;

public record Condition<E>(
    String field,
    Collection<?> values,
    PredicateBuilder<E> predicate
) {}
