package common.libs.jpa;

import common.libs.jpa.condition.QueryBuilder;
import common.libs.model.AppPageParam;
import common.libs.model.FilterCondition;
import common.libs.model.FilterOp;
import common.libs.model.TableSearchRequest;
import org.junit.jupiter.api.Test;

import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class FilterConditionsTest {

    public static class TestEntity {
        private String name;
        private String status;
        private Integer amount;
        private boolean enabled;

        public String getName() { return name; }
        public String getStatus() { return status; }
        public Integer getAmount() { return amount; }
        public boolean isEnabled() { return enabled; }
    }

    @Test
    void applyWithNullFiltersIsNoOp() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        assertDoesNotThrow(() ->
            FilterConditions.apply(spec, null, TestEntity.class, Set.of("name"))
        );
    }

    @Test
    void applyWithEmptyFiltersIsNoOp() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        assertDoesNotThrow(() ->
            FilterConditions.apply(spec, List.of(), TestEntity.class, Set.of("name"))
        );
    }

    @Test
    void unknownFieldIsSkipped() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("unknownField", FilterOp.eq, "test");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("unknownField"));
        assertEquals(0, spec.conditionCount());
    }

    @Test
    void fieldNotInAllowlistIsSkipped() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("status", FilterOp.eq, "active");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name"));
        assertEquals(0, spec.conditionCount());
    }

    @Test
    void emptyAllowlistRejectsAll() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("name", FilterOp.eq, "test");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Collections.emptySet());
        assertEquals(0, spec.conditionCount());
    }

    @Test
    void eqFilterAppliedToAllowedField() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("name", FilterOp.eq, "test");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name", "status"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void containsFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("name", FilterOp.contains, "partial");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void inFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValues("name", List.of("a", "b"));
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void betweenFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofRange("amount", 10, 100);
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("amount"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void isNullFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.of("name", FilterOp.isNull);
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void isNotNullFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.of("name", FilterOp.isNotNull);
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("name"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void neFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("status", FilterOp.ne, "deleted");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("status"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void geFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("amount", FilterOp.ge, 10);
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("amount"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void leFilterApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("amount", FilterOp.le, 100);
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("amount"));
        assertTrue(spec.conditionCount() > 0);
    }

    @Test
    void multipleFiltersApplied() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        List<FilterCondition> filters = List.of(
            FilterCondition.ofValue("name", FilterOp.contains, "test"),
            FilterCondition.ofValue("status", FilterOp.eq, "active"),
            FilterCondition.ofRange("amount", 1, 100)
        );
        FilterConditions.apply(spec, filters, TestEntity.class, Set.of("name", "status", "amount"));
        assertEquals(3, spec.conditionCount());
    }

    @Test
    void booleanFieldResolvedViaIsGetter() {
        Set<String> fields = common.libs.util.BeanUtil.getPropertyNames(TestEntity.class);
        assertTrue(fields.contains("enabled"));
    }

    @Test
    void toPageParamConversion() {
        TableSearchRequest req = new TableSearchRequest();
        req.setPageIndex(2);
        req.setPageSize(25);
        AppPageParam param = FilterConditions.toPageParam(req);
        assertEquals(2, param.getPageIndex());
        assertEquals(25, param.getPageSize());
    }

    @Test
    void booleanFieldWithStringValueTrue() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("enabled", FilterOp.eq, "true");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("enabled"));
        assertTrue(spec.conditionCount() > 0);
        assertEquals(Boolean.TRUE, spec.conditions().getFirst().values().iterator().next());
    }

    @Test
    void booleanFieldWithStringValueFalse() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("enabled", FilterOp.eq, "false");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("enabled"));
        assertTrue(spec.conditionCount() > 0);
        assertEquals(Boolean.FALSE, spec.conditions().getFirst().values().iterator().next());
    }

    @Test
    void integerFieldWithStringValue() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValue("amount", FilterOp.eq, "42");
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("amount"));
        assertTrue(spec.conditionCount() > 0);
        assertEquals(42, spec.conditions().getFirst().values().iterator().next());
    }

    @Test
    void inFilterWithBooleanStringValues() {
        QueryBuilder<TestEntity> spec = new QueryBuilder<>(TestEntity.class);
        FilterCondition filter = FilterCondition.ofValues("enabled", List.of("true", "false"));
        FilterConditions.apply(spec, List.of(filter), TestEntity.class, Set.of("enabled"));
        assertTrue(spec.conditionCount() > 0);
        Collection<?> values = spec.conditions().getFirst().values();
        assertTrue(values.contains(Boolean.TRUE));
        assertTrue(values.contains(Boolean.FALSE));
    }
}
