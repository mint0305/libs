package common.libs.jpa.condition;

import common.libs.jpa.exception.JpaInvalidParamException;
import common.libs.jpa.exception.JpaNonUniqueResultException;
import common.libs.jpa.exception.JpaNotFoundException;
import common.libs.model.AppPageResult;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;

@Component
public class QueryManagerImpl implements QueryManager {

    private final EntityManager entityManager;

    public QueryManagerImpl(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    public <E> List<E> list(QueryBuilder<E> queryBuilder) {
        TypedQuery<E> query = createTypedQuery(queryBuilder);
        if (queryBuilder.getPageable() != null) {
            query.setFirstResult((int) queryBuilder.getPageable().getOffset());
            query.setMaxResults(queryBuilder.getPageable().getPageSize());
        }
        return query.getResultList();
    }

    @Override
    public <E> Optional<E> findById(Object id, Class<E> clazz) {
        if (id == null) {
            throw new JpaInvalidParamException("id is null for entity: " + clazz.getName());
        }
        return Optional.ofNullable(entityManager.find(clazz, id));
    }

    @Override
    public <E> E getById(Object id, Class<E> clazz) {
        return findById(id, clazz)
                .orElseThrow(() -> new JpaNotFoundException("entity not found by id: " + id + ", class: " + clazz.getName()));
    }

    @Override
    public <E> boolean exists(QueryBuilder<E> queryBuilder) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Integer> cq = cb.createQuery(Integer.class);
        Root<E> root = cq.from(queryBuilder.getClazz());

        List<Predicate> predicates = new ArrayList<>();
        for (Condition<E> condition : queryBuilder.conditions()) {
            predicates.add(condition.predicate().apply(root, cq, cb));
        }
        cq.select(cb.literal(1)).where(cb.and(predicates.toArray(new Predicate[0])));

        return entityManager.createQuery(cq).setMaxResults(1).getResultList().size() > 0;
    }

    @Override
    public <E, D> List<D> list(QueryBuilder<E> queryBuilder, Function<E, D> mapper) {
        return list(queryBuilder).stream().map(mapper).toList();
    }

    @Override
    public <E, D> AppPageResult<D> listPaged(QueryBuilder<E> queryBuilder, Function<E, D> mapper) {
        return listPaged(queryBuilder).map(mapper);
    }

    @Override
    public <E> AppPageResult<E> listPaged(QueryBuilder<E> queryBuilder) {
        if (queryBuilder.getPageable() == null) {
            throw new JpaInvalidParamException("pageable is required for paged query");
        }
        TypedQuery<E> query = createTypedQuery(queryBuilder)
                .setFirstResult((int) queryBuilder.getPageable().getOffset())
                .setMaxResults(queryBuilder.getPageable().getPageSize());
        List<E> content = query.getResultList();
        long total = count(queryBuilder);
        return AppPageResult.of(total, content);
    }

    @Override
    public <E> Optional<E> find(QueryBuilder<E> queryBuilder) {
        List<E> resultList = createTypedQuery(queryBuilder)
                .setMaxResults(2)
                .getResultList();
        if (CollectionUtils.isEmpty(resultList)) {
            return Optional.empty();
        }
        if (resultList.size() > 1) {
            throw new JpaNonUniqueResultException("query returned more than one result, class: " + queryBuilder.getClazz().getName());
        }
        return Optional.ofNullable(resultList.getFirst());
    }

    @Override
    public <E, D> Optional<D> find(QueryBuilder<E> queryBuilder, Function<E, D> mapper) {
        return find(queryBuilder).map(mapper);
    }

    @Override
    public <E> Long count(QueryBuilder<E> queryBuilder) {
        CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
        CriteriaQuery<Long> criteriaQuery = criteriaBuilder.createQuery(Long.class);
        Root<E> root = criteriaQuery.from(queryBuilder.getClazz());

        List<Predicate> predicates = new ArrayList<>();
        for (Condition<E> condition : queryBuilder.conditions()) {
            predicates.add(condition.predicate().apply(root, criteriaQuery, criteriaBuilder));
        }
        Predicate predicate = criteriaBuilder.and(predicates.toArray(new Predicate[0]));

        if (queryBuilder.isDistinct()) {
            criteriaQuery.select(criteriaBuilder.countDistinct(root));
        } else {
            criteriaQuery.select(criteriaBuilder.count(root));
        }
        criteriaQuery.where(predicate);
        return entityManager.createQuery(criteriaQuery).getSingleResult();
    }

    private <E> TypedQuery<E> createTypedQuery(QueryBuilder<E> queryBuilder) {
        CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
        CriteriaQuery<E> criteriaQuery = criteriaBuilder.createQuery(queryBuilder.getClazz());
        Root<E> root = criteriaQuery.from(queryBuilder.getClazz());

        List<Predicate> predicates = new ArrayList<>();
        for (Condition<E> condition : queryBuilder.conditions()) {
            predicates.add(condition.predicate().apply(root, criteriaQuery, criteriaBuilder));
        }
        Predicate predicate = criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        criteriaQuery.where(predicate);

        if (queryBuilder.getSort() != null) {
            List<Order> orders = new ArrayList<>();
            for (Sort.Order order : queryBuilder.getSort()) {
                if (order.getDirection() == Sort.Direction.ASC) {
                    orders.add(criteriaBuilder.asc(root.get(order.getProperty())));
                } else {
                    orders.add(criteriaBuilder.desc(root.get(order.getProperty())));
                }
            }
            criteriaQuery.orderBy(orders);
        }

        if (queryBuilder.isDistinct()) {
            criteriaQuery.distinct(true);
        }

        return entityManager.createQuery(criteriaQuery);
    }
}
