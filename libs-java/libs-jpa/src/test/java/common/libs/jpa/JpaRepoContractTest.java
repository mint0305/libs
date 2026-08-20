package common.libs.jpa;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class JpaRepoContractTest {

    @Test
    void jpaRepoShouldNotRequireBaseJpaEntityTypes() throws NoSuchMethodException {
        assertEquals(Class.class, JpaRepo.class.getMethod("entity").getReturnType());
        assertEquals(Class[].class, JpaRepo.class.getMethod("extra").getReturnType());
        assertFalse(JpaRepo.class.getMethod("entity").getGenericReturnType().getTypeName().contains("BaseJpaEntity"));
        assertFalse(JpaRepo.class.getMethod("extra").getGenericReturnType().getTypeName().contains("BaseJpaEntity"));
    }
}
