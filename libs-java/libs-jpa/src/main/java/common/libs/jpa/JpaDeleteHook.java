package common.libs.jpa;

import jakarta.persistence.EntityManager;

public interface JpaDeleteHook<T> {
    boolean supports(Class<?> entityClass);

    void delete(EntityManager entityManager, T entity);
}
