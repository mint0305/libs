package common.libs.jpa.condition;

import org.junit.jupiter.api.Test;

import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertFalse;

class QueryManagerContractTest {

    @Test
    void queryManagerShouldNotExposeNativeSqlBuilderMethods() {
        boolean hasNativeSqlMethod = Arrays.stream(QueryManager.class.getMethods())
            .anyMatch(method -> Arrays.stream(method.getParameterTypes())
                .anyMatch(type -> type.getName().equals("common.libs.jpa.SqlBuilder")));

        assertFalse(hasNativeSqlMethod);
    }

    @Test
    void queryBuilderShouldNotExposeSpringDataExecutorMethods() {
        boolean exposesExecutorMethod = Arrays.stream(QueryBuilder.class.getMethods())
            .anyMatch(method -> Arrays.stream(method.getParameterTypes())
                .anyMatch(type -> type.getName().equals("org.springframework.data.jpa.repository.JpaSpecificationExecutor")));

        assertFalse(exposesExecutorMethod);
    }
}
