package common.libs.jpa.condition;

import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class QueryManagerImplTest {

    @Test
    void existsShouldUseSelectLiteralOne() {
        EntityManager entityManager = mock(EntityManager.class);
        CriteriaBuilder criteriaBuilder = mock(CriteriaBuilder.class);
        @SuppressWarnings("unchecked")
        CriteriaQuery<Integer> criteriaQuery = mock(CriteriaQuery.class);
        @SuppressWarnings("unchecked")
        Root<TestEntity> root = mock(Root.class);
        Predicate predicate = mock(Predicate.class);
        jakarta.persistence.criteria.Expression<Integer> literalOne = mock(jakarta.persistence.criteria.Expression.class);
        @SuppressWarnings("unchecked")
        TypedQuery<Integer> typedQuery = mock(TypedQuery.class);

        when(entityManager.getCriteriaBuilder()).thenReturn(criteriaBuilder);
        when(criteriaBuilder.createQuery(Integer.class)).thenReturn(criteriaQuery);
        when(criteriaQuery.from(TestEntity.class)).thenReturn(root);
        when(criteriaBuilder.literal(1)).thenReturn(literalOne);
        when(criteriaBuilder.and(any(Predicate[].class))).thenReturn(predicate);
        when(criteriaQuery.select(literalOne)).thenReturn(criteriaQuery);
        when(criteriaQuery.where(predicate)).thenReturn(criteriaQuery);
        when(entityManager.createQuery(criteriaQuery)).thenReturn(typedQuery);
        when(typedQuery.setMaxResults(1)).thenReturn(typedQuery);
        when(typedQuery.getResultList()).thenReturn(List.of(1));

        QueryManagerImpl queryManager = new QueryManagerImpl(entityManager);

        boolean exists = queryManager.exists(new QueryBuilder<>(TestEntity.class));

        assertTrue(exists);
        verify(criteriaBuilder).literal(1);
        verify(criteriaQuery).select(literalOne);
        verify(typedQuery).setMaxResults(1);
    }

    @Test
    void countShouldUseCountDistinctForDistinctQuery() {
        EntityManager entityManager = mock(EntityManager.class);
        CriteriaBuilder criteriaBuilder = mock(CriteriaBuilder.class);
        CriteriaQuery<Long> criteriaQuery = mock(CriteriaQuery.class);
        @SuppressWarnings("unchecked")
        Root<TestEntity> root = mock(Root.class);
        Predicate predicate = mock(Predicate.class);
        jakarta.persistence.criteria.Expression<Long> countExpression = mock(jakarta.persistence.criteria.Expression.class);
        @SuppressWarnings("unchecked")
        TypedQuery<Long> typedQuery = mock(TypedQuery.class);

        when(entityManager.getCriteriaBuilder()).thenReturn(criteriaBuilder);
        when(criteriaBuilder.createQuery(Long.class)).thenReturn(criteriaQuery);
        when(criteriaQuery.from(TestEntity.class)).thenReturn(root);
        when(criteriaBuilder.and(any(Predicate[].class))).thenReturn(predicate);
        when(criteriaBuilder.countDistinct(root)).thenReturn(countExpression);
        when(criteriaQuery.select(countExpression)).thenReturn(criteriaQuery);
        when(criteriaQuery.where(predicate)).thenReturn(criteriaQuery);
        when(entityManager.createQuery(criteriaQuery)).thenReturn(typedQuery);
        when(typedQuery.getSingleResult()).thenReturn(1L);

        QueryManagerImpl queryManager = new QueryManagerImpl(entityManager);

        queryManager.count(new QueryBuilder<>(TestEntity.class).distinct());

        verify(criteriaBuilder).countDistinct(root);
    }

    static class TestEntity {
    }
}
