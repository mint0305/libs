package common.libs.jpa.condition;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

@FunctionalInterface
public interface PredicateBuilder<E> {
    Predicate apply(Root<E> root, CriteriaQuery<?> query, CriteriaBuilder cb);
}
