package common.libs.jpa.condition;

import common.libs.util.ReflectionUtil;
import common.libs.util.model.SerializableFunction;
import jakarta.persistence.criteria.*;
import lombok.Getter;
import org.apache.commons.collections4.CollectionUtils;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

@Getter
public class QueryBuilder<E> {

    private final Class<E> clazz;
    private final List<Condition<E>> conditions = new ArrayList<>();
    private boolean distinct = false;
    private Pageable pageable;
    private Sort sort;

    public QueryBuilder(Class<E> clazz) {
        this.clazz = clazz;
    }

    public QueryBuilder<E> addCondition(Condition<E> condition) {
        conditions.add(condition);
        return this;
    }

    public int conditionCount() {
        return conditions.size();
    }

    public List<Condition<E>> conditions() {
        return Collections.unmodifiableList(conditions);
    }

    public <V> QueryBuilder<E> eq(SerializableFunction<E, V> function, V value) {
        if (value != null) {
            conditions.add(Conditions.eq(ReflectionUtil.getFieldName(function), value));
        }
        return this;
    }

    public <V> QueryBuilder<E> contains(SerializableFunction<E, V> function, String value) {
        if (StringUtils.isNotBlank(value)) {
            conditions.add(Conditions.like(ReflectionUtil.getFieldName(function), value.trim()));
        }
        return this;
    }

    public <V extends Comparable<V>> QueryBuilder<E> between(SerializableFunction<E, V> function, V start, V end) {
        if (start != null && end != null) {
            conditions.add(Conditions.between(ReflectionUtil.getFieldName(function), start, end));
        }
        return this;
    }

    public <V> QueryBuilder<E> in(SerializableFunction<E, V> field, Collection<V> values) {
        if (CollectionUtils.isNotEmpty(values)) {
            conditions.add(Conditions.in(ReflectionUtil.getFieldName(field), values));
        }
        return this;
    }

    public <V extends Comparable<V>> QueryBuilder<E> ge(SerializableFunction<E, V> function, V value) {
        if (value != null) {
            conditions.add(Conditions.ge(ReflectionUtil.getFieldName(function), value));
        }
        return this;
    }

    public <V extends Comparable<V>> QueryBuilder<E> le(SerializableFunction<E, V> function, V value) {
        if (value != null) {
            conditions.add(Conditions.le(ReflectionUtil.getFieldName(function), value));
        }
        return this;
    }

    public <V> QueryBuilder<E> ne(SerializableFunction<E, V> function, V value) {
        if (value != null) {
            conditions.add(Conditions.ne(ReflectionUtil.getFieldName(function), value));
        }
        return this;
    }

    public <V> QueryBuilder<E> isNull(SerializableFunction<E, V> function) {
        conditions.add(Conditions.isNull(ReflectionUtil.getFieldName(function)));
        return this;
    }

    public <V> QueryBuilder<E> isNotNull(SerializableFunction<E, V> function) {
        conditions.add(Conditions.isNotNull(ReflectionUtil.getFieldName(function)));
        return this;
    }

    public <V> QueryBuilder<E> isEmpty(SerializableFunction<E, V> function) {
        conditions.add(Conditions.isEmpty(ReflectionUtil.getFieldName(function)));
        return this;
    }

    public <V> QueryBuilder<E> isNotEmpty(SerializableFunction<E, V> function) {
        conditions.add(Conditions.isNotEmpty(ReflectionUtil.getFieldName(function)));
        return this;
    }

    public QueryBuilder<E> page(int pageIndex, int pageSize) {
        int safePageIndex = Math.max(pageIndex, 1);
        int safePageSize = Math.max(pageSize, 1);
        this.pageable = PageRequest.of(safePageIndex - 1, safePageSize);
        return this;
    }

    public QueryBuilder<E> orderByDesc(SerializableFunction<E, ?> field) {
        this.sort = appendSort(Sort.by(ReflectionUtil.findFieldName(field)).descending());
        return this;
    }

    public QueryBuilder<E> orderByAsc(SerializableFunction<E, ?> field) {
        this.sort = appendSort(Sort.by(ReflectionUtil.findFieldName(field)).ascending());
        return this;
    }

    public QueryBuilder<E> distinct() {
        this.distinct = true;
        return this;
    }

    public Specification<E> toSpecification() {
        return (root, query, criteriaBuilder) -> {
            if (distinct) {
                query.distinct(true);
            }
            List<Predicate> predicates = new ArrayList<>();
            for (Condition<E> condition : conditions) {
                predicates.add(condition.predicate().apply(root, query, criteriaBuilder));
            }
            applySorting(query, root, criteriaBuilder);
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    public Specification<E> toPredicateSpecification() {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            for (Condition<E> condition : conditions) {
                predicates.add(condition.predicate().apply(root, query, criteriaBuilder));
            }
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    private void applySorting(CriteriaQuery<?> query, Root<E> root, CriteriaBuilder criteriaBuilder) {
        if (sort != null) {
            List<Order> orders = new ArrayList<>();
            for (Sort.Order order : sort) {
                if (order.getDirection() == Sort.Direction.ASC) {
                    orders.add(criteriaBuilder.asc(root.get(order.getProperty())));
                } else {
                    orders.add(criteriaBuilder.desc(root.get(order.getProperty())));
                }
            }
            query.orderBy(orders);
        }
    }

    private Sort appendSort(Sort next) {
        if (this.sort == null) {
            return next;
        }
        return this.sort.and(next);
    }
}
