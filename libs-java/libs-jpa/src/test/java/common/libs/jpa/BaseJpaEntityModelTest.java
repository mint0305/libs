package common.libs.jpa;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.persistence.Column;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import java.lang.reflect.Field;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.junit.jupiter.api.Test;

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
  void auditFieldsShouldUseStableJavaAndDatabaseNames() throws NoSuchFieldException {
    assertAuditField("createdBy", "created_by", CreatedBy.class, false);
    assertAuditField("createdAt", "created_at", CreatedDate.class, false);
    assertAuditField("updatedBy", "updated_by", LastModifiedBy.class, true);
    assertAuditField("updatedAt", "updated_at", LastModifiedDate.class, true);

    assertThrows(NoSuchFieldException.class, () -> BaseJpaEntity.class.getDeclaredField("createdDate"));
    assertThrows(NoSuchFieldException.class, () -> BaseJpaEntity.class.getDeclaredField("lastModifiedBy"));
    assertThrows(NoSuchFieldException.class, () -> BaseJpaEntity.class.getDeclaredField("lastModifiedDate"));
  }

  @Test
  void repositoryShouldAllowEntityWithoutBaseClass() {
    BaseRepository<PlainEntity> repository = new PlainEntityRepository();

    assertTrue(repository.entityClass.equals(PlainEntity.class));
  }

  static class PlainEntity {
    private String code;
  }

  static class PlainEntityRepository extends BaseRepository<PlainEntity> {}

  private void assertAuditField(
      String fieldName,
      String columnName,
      Class<? extends java.lang.annotation.Annotation> auditAnnotation,
      boolean updatable)
      throws NoSuchFieldException {
    Field field = BaseJpaEntity.class.getDeclaredField(fieldName);
    assertNotNull(field.getAnnotation(auditAnnotation));
    Column column = field.getAnnotation(Column.class);
    assertNotNull(column);
    assertEquals(columnName, column.name());
    assertFalse(column.nullable());
    assertEquals(updatable, column.updatable());
  }
}
