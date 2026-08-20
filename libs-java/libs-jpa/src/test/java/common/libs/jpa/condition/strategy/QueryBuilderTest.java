package common.libs.jpa.condition.strategy;

import common.libs.jpa.condition.QueryBuilder;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

import java.time.Instant;
import java.util.Iterator;

import static org.junit.jupiter.api.Assertions.assertEquals;

class QueryBuilderTest {

    @Test
    void containsShouldIgnoreBlankAndTrimText() {
        QueryBuilder<TestEntity> blankBuilder = new QueryBuilder<>(TestEntity.class);
        blankBuilder.contains(TestEntity::getName, "   ");
        assertEquals(0, blankBuilder.conditionCount());

        QueryBuilder<TestEntity> trimBuilder = new QueryBuilder<>(TestEntity.class);
        trimBuilder.contains(TestEntity::getName, "  alpha  ");
        assertEquals(1, trimBuilder.conditionCount());
        assertEquals("alpha", trimBuilder.conditions().get(0).values().iterator().next());
    }

    @Test
    void nullableConditionsShouldBeSkipped() {
        QueryBuilder<TestEntity> builder = new QueryBuilder<>(TestEntity.class);
        builder.ge(TestEntity::getCreatedDate, null)
                .le(TestEntity::getCreatedDate, null)
                .ne(TestEntity::getName, null)
                .between(TestEntity::getCreatedDate, null, Instant.now());
        assertEquals(0, builder.conditionCount());
    }

    @Test
    void orderByShouldSupportMultipleFields() {
        QueryBuilder<TestEntity> builder = new QueryBuilder<>(TestEntity.class);
        builder.orderByAsc(TestEntity::getName)
                .orderByDesc(TestEntity::getCreatedDate);

        Iterator<Sort.Order> iterator = builder.getSort().iterator();
        Sort.Order first = iterator.next();
        Sort.Order second = iterator.next();

        assertEquals("name", first.getProperty());
        assertEquals(Sort.Direction.ASC, first.getDirection());
        assertEquals("createdDate", second.getProperty());
        assertEquals(Sort.Direction.DESC, second.getDirection());
    }

    private static class TestEntity {
        private String name;
        private Instant createdDate;

        public String getName() {
            return name;
        }

        public Instant getCreatedDate() {
            return createdDate;
        }
    }
}
