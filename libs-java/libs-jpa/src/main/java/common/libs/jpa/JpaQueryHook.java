package common.libs.jpa;

import common.libs.jpa.condition.QueryBuilder;

public interface JpaQueryHook<T> {
    boolean supports(Class<?> entityClass);

    void apply(QueryBuilder<T> spec);
}
