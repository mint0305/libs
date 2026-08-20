package common.libs.jpa;

import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BaseJpaEntityModelTest {

    @Test
    void baseJpaEntityShouldBeMappedSuperclassWithId() throws NoSuchFieldException {
        assertNotNull(BaseJpaEntity.class.getAnnotation(MappedSuperclass.class));
        assertNotNull(BaseJpaEntity.class.getDeclaredField("id").getAnnotation(Id.class));
    }

    @Test
    void baseJpaEntityShouldNotDeclareDeletedField() {
        assertThrows(NoSuchFieldException.class, () -> BaseJpaEntity.class.getDeclaredField("deleted"));
    }

    @Test
    void repositoryShouldAllowEntityWithoutBaseClass() {
        BaseRepository<PlainEntity> repository = new PlainEntityRepository();

        assertTrue(repository.entityClass.equals(PlainEntity.class));
    }

    static class PlainEntity {
        private String code;
    }

    static class PlainEntityRepository extends BaseRepository<PlainEntity> {
    }
}
