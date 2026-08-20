package common.libs.jpa.condition;

import common.libs.model.AppPageResult;

import java.util.List;
import java.util.Optional;
import java.util.function.Function;

public interface QueryManager {
    <E> List<E> list(QueryBuilder<E> queryBuilder);

    <E> Optional<E> findById(Object id, Class<E> clazz);

    <E> E getById(Object id, Class<E> clazz);

    <E> boolean exists(QueryBuilder<E> queryBuilder);

    <E, D> List<D> list(QueryBuilder<E> queryBuilder, Function<E, D> mapper);

    <E, D> AppPageResult<D> listPaged(QueryBuilder<E> queryBuilder, Function<E, D> mapper);

    <E> AppPageResult<E> listPaged(QueryBuilder<E> queryBuilder);

    <E> Optional<E> find(QueryBuilder<E> queryBuilder);

    <E, D> Optional<D> find(QueryBuilder<E> queryBuilder, Function<E, D> mapper);

    <E> Long count(QueryBuilder<E> queryBuilder);
}
