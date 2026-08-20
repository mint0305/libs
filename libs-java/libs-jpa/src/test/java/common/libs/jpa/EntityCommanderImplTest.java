package common.libs.jpa;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EntityCommanderImplTest {

    @Test
    void saveAllShouldMergeAllEntities() {
        EntityManager entityManager = mock(EntityManager.class);
        EntityCommanderImpl commander = new EntityCommanderImpl(entityManager);

        TestPO newEntity = new TestPO();
        TestPO existingEntity = new TestPO();
        existingEntity.setId("existing-id");
        when(entityManager.merge(newEntity)).thenReturn(newEntity);
        when(entityManager.merge(existingEntity)).thenReturn(existingEntity);

        List<TestPO> saved = assertDoesNotThrow(() ->
                commander.saveAll(Arrays.asList(newEntity, existingEntity, null))
        );

        assertEquals(2, saved.size());
        assertFalse(saved.contains(null));
        verify(entityManager, times(2)).merge(any(TestPO.class));
    }

    @Test
    void saveAllShouldMergeNonBaseJpaEntities() {
        EntityManager entityManager = mock(EntityManager.class);
        EntityCommanderImpl commander = new EntityCommanderImpl(entityManager);

        PlainEntity newEntity = new PlainEntity();
        PlainEntity existingEntity = new PlainEntity();
        when(entityManager.merge(newEntity)).thenReturn(newEntity);
        when(entityManager.merge(existingEntity)).thenReturn(existingEntity);

        List<PlainEntity> saved = commander.saveAll(List.of(newEntity, existingEntity));

        assertEquals(2, saved.size());
        verify(entityManager, times(2)).merge(any(PlainEntity.class));
    }

    @Test
    void deleteShouldNotFlushManually() {
        EntityManager entityManager = mock(EntityManager.class);
        EntityCommanderImpl commander = new EntityCommanderImpl(entityManager);
        TestPO entity = new TestPO();

        commander.delete(entity);

        verify(entityManager).remove(entity);
        verify(entityManager, never()).flush();
    }

    static class TestPO extends BaseJpaEntity {
    }

    static class PlainEntity {
    }
}
