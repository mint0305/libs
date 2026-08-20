package common.libs.jpa;

import common.libs.jpa.condition.QueryBuilder;
import common.libs.jpa.condition.QueryManager;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.lang.reflect.Field;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BaseRepositoryHookTest {

    @Test
    void queryHooksShouldApplyAfterCallerSpec() throws Exception {
        QueryManager queryManager = mock(QueryManager.class);
        when(queryManager.list(any(QueryBuilder.class))).thenReturn(List.of());
        TestRepository repository = new TestRepository();
        setField(repository, "queryManager", queryManager);
        setField(repository, "queryHooks", List.of(new NameQueryHook()));

        repository.list(spec -> spec.eq(TestEntity::getCode, "caller"));

        ArgumentCaptor<QueryBuilder<TestEntity>> captor = ArgumentCaptor.forClass(QueryBuilder.class);
        verify(queryManager).list(captor.capture());
        assertEquals(2, captor.getValue().conditionCount());
    }

    @Test
    void deleteShouldUseMatchingHook() throws Exception {
        EntityManager entityManager = mock(EntityManager.class);
        TestRepository repository = new TestRepository();
        setField(repository, "entityManager", entityManager);
        setField(repository, "deleteHooks", List.of(new MarkDeleteHook()));
        TestEntity entity = new TestEntity();

        repository.delete(entity);

        assertEquals("deleted", entity.getCode());
        verify(entityManager).merge(entity);
    }

    @Test
    void deleteShouldRejectMultipleMatchingHooks() throws Exception {
        TestRepository repository = new TestRepository();
        setField(repository, "deleteHooks", List.of(new MarkDeleteHook(), new MarkDeleteHook()));

        assertThrows(IllegalArgumentException.class, () -> repository.delete(new TestEntity()));
    }

    @Test
    void deleteAllShouldUseMatchingHookForEachEntity() throws Exception {
        EntityManager entityManager = mock(EntityManager.class);
        TestRepository repository = new TestRepository();
        setField(repository, "entityManager", entityManager);
        setField(repository, "deleteHooks", List.of(new MarkDeleteHook()));
        TestEntity first = new TestEntity();
        TestEntity second = new TestEntity();

        repository.deleteAll(List.of(first, second));

        assertEquals("deleted", first.getCode());
        assertEquals("deleted", second.getCode());
        verify(entityManager, times(2)).merge(any(TestEntity.class));
    }

    @Test
    void deleteAllAndFlushShouldUseHooksBeforeFlush() throws Exception {
        EntityManager entityManager = mock(EntityManager.class);
        TestRepository repository = new TestRepository();
        setField(repository, "entityManager", entityManager);
        setField(repository, "deleteHooks", List.of(new MarkDeleteHook()));
        TestEntity entity = new TestEntity();

        repository.deleteAllAndFlush(List.of(entity));

        assertEquals("deleted", entity.getCode());
        verify(entityManager).merge(entity);
        verify(entityManager).flush();
    }

    private static void setField(Object target, String fieldName, Object value) throws Exception {
        Field field = BaseRepository.class.getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }

    static class TestEntity {
        private String code;

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }
    }

    static class TestRepository extends BaseRepository<TestEntity> {
    }

    static class NameQueryHook implements JpaQueryHook<TestEntity> {
        @Override
        public boolean supports(Class<?> entityClass) {
            return TestEntity.class.equals(entityClass);
        }

        @Override
        public void apply(QueryBuilder<TestEntity> spec) {
            spec.eq(TestEntity::getCode, "hook");
        }
    }

    static class MarkDeleteHook implements JpaDeleteHook<TestEntity> {
        @Override
        public boolean supports(Class<?> entityClass) {
            return TestEntity.class.equals(entityClass);
        }

        @Override
        public void delete(EntityManager entityManager, TestEntity entity) {
            entity.setCode("deleted");
            entityManager.merge(entity);
        }
    }
}
