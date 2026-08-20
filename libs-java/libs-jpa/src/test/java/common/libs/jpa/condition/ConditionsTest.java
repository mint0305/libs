package common.libs.jpa.condition;

import jakarta.persistence.criteria.*;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ConditionsTest {

    @SuppressWarnings("unchecked")
    private <E> Root<E> mockRoot() {
        Root<E> root = mock(Root.class);
        Path<Object> path = mock(Path.class);
        when(root.get(anyString())).thenReturn((Path) path);
        return root;
    }

    @Test
    void eqShouldBuildEqualPredicate() {
        Condition<Object> condition = Conditions.eq("name", "alpha");
        assertEquals("name", condition.field());
        assertEquals(List.of("alpha"), condition.values());

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        Predicate predicate = mock(Predicate.class);
        when(cb.equal(any(), eq("alpha"))).thenReturn(predicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        Predicate result = condition.predicate().apply(root, query, cb);
        assertSame(predicate, result);
        verify(cb).equal(root.get("name"), "alpha");
    }

    @Test
    void likeShouldEscapeWildcards() {
        Condition<Object> condition = Conditions.like("name", "100%_test");
        assertEquals("name", condition.field());

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        Predicate predicate = mock(Predicate.class);
        when(cb.like(any(), anyString())).thenReturn(predicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        condition.predicate().apply(root, query, cb);
        verify(cb).like(root.get("name"), "%100\\%\\_test%");
    }

    @Test
    void betweenShouldBuildBetweenPredicate() {
        Condition<Object> condition = Conditions.between("age", 10, 20);
        assertEquals("age", condition.field());
        assertEquals(List.of(10, 20), condition.values());

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        @SuppressWarnings("unchecked")
        Predicate predicate = mock(Predicate.class);
        when(cb.between(any(), any(Comparable.class), any(Comparable.class))).thenReturn(predicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        condition.predicate().apply(root, query, cb);
        verify(cb).between(root.get("age"), 10, 20);
    }

    @Test
    void andShouldCombinePredicates() {
        Condition<Object> c1 = Conditions.eq("a", 1);
        Condition<Object> c2 = Conditions.eq("b", 2);
        Condition<Object> combined = Conditions.and(List.of(c1, c2));

        assertNull(combined.field());

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        Predicate p1 = mock(Predicate.class);
        Predicate p2 = mock(Predicate.class);
        Predicate andPredicate = mock(Predicate.class);
        when(cb.equal(any(), any())).thenReturn(p1).thenReturn(p2);
        when(cb.and(any(Predicate[].class))).thenReturn(andPredicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        Predicate result = combined.predicate().apply(root, query, cb);
        assertSame(andPredicate, result);
    }

    @Test
    void orShouldCombinePredicates() {
        Condition<Object> c1 = Conditions.eq("a", 1);
        Condition<Object> c2 = Conditions.eq("b", 2);
        Condition<Object> combined = Conditions.or(List.of(c1, c2));

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        when(cb.equal(any(), any())).thenReturn(mock(Predicate.class));
        Predicate orPredicate = mock(Predicate.class);
        when(cb.or(any(Predicate[].class))).thenReturn(orPredicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        Predicate result = combined.predicate().apply(root, query, cb);
        assertSame(orPredicate, result);
    }

    @Test
    void isNullShouldBuildIsNullPredicate() {
        Condition<Object> condition = Conditions.isNull("name");

        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        Predicate predicate = mock(Predicate.class);
        when(cb.isNull(any())).thenReturn(predicate);

        Root<Object> root = mockRoot();
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        condition.predicate().apply(root, query, cb);
        verify(cb).isNull(root.get("name"));
    }

    @Test
    void inShouldBuildInPredicate() {
        Condition<Object> condition = Conditions.in("status", List.of("a", "b"));

        @SuppressWarnings("unchecked")
        Path<Object> path = mock(Path.class);
        Root<Object> root = mock(Root.class);
        when(root.get("status")).thenReturn(path);

        @SuppressWarnings("unchecked")
        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        CriteriaQuery<?> query = mock(CriteriaQuery.class);

        condition.predicate().apply(root, query, cb);
        verify(path).in(List.of("a", "b"));
    }
}
