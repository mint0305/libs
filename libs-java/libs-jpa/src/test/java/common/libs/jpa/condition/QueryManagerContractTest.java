package common.libs.jpa.condition;

import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.Arrays;
import org.junit.jupiter.api.Test;

class QueryManagerContractTest {

  @Test
  void queryManagerShouldNotExposeNativeSqlBuilderMethods() {
    boolean hasNativeSqlMethod =
        Arrays.stream(QueryManager.class.getMethods())
            .anyMatch(
                method ->
                    Arrays.stream(method.getParameterTypes())
                        .anyMatch(type -> type.getName().equals("common.libs.jpa.SqlBuilder")));

    assertFalse(hasNativeSqlMethod);
  }

  @Test
  void queryBuilderShouldNotExposeSpringDataExecutorMethods() {
    boolean exposesExecutorMethod =
        Arrays.stream(QueryBuilder.class.getMethods())
            .anyMatch(
                method ->
                    Arrays.stream(method.getParameterTypes())
                        .anyMatch(
                            type ->
                                type.getName()
                                    .equals(
                                        "org.springframework.data.jpa.repository.JpaSpecificationExecutor")));

    assertFalse(exposesExecutorMethod);
  }
}
