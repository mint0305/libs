package common.libs.jdbc;

import common.libs.jdbc.dialect.LimitOffsetJdbcDialect;
import common.libs.model.AppPageParam;
import common.libs.model.AppPageResult;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JdbcQueryManagerImplTest {

    @Test
    void listShouldMapRowsToBeanProperties() {
        NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        JdbcQueryManager manager = new JdbcQueryManagerImpl(jdbc, new LimitOffsetJdbcDialect());
        SqlBuilder sql = SqlBuilder.of("select id, name from demo");
        when(jdbc.queryForList(eq(sql.toString()), any(MapSqlParameterSource.class)))
            .thenReturn(List.of(Map.of("id", "1", "name", "demo")));

        List<DemoRow> rows = manager.list(sql, DemoRow.class);

        assertEquals("1", rows.getFirst().getId());
        assertEquals("demo", rows.getFirst().getName());
    }

    @Test
    void findOneShouldReturnEmptyWhenNoRows() {
        NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        JdbcQueryManager manager = new JdbcQueryManagerImpl(jdbc, new LimitOffsetJdbcDialect());
        SqlBuilder sql = SqlBuilder.of("select id from demo");
        when(jdbc.queryForList(eq(sql + " LIMIT 2"), any(MapSqlParameterSource.class))).thenReturn(List.of());

        Optional<DemoRow> row = manager.findOne(sql, DemoRow.class);

        assertTrue(row.isEmpty());
    }

    @Test
    void findOneShouldRejectMultipleRows() {
        NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        JdbcQueryManager manager = new JdbcQueryManagerImpl(jdbc, new LimitOffsetJdbcDialect());
        SqlBuilder sql = SqlBuilder.of("select id from demo");
        when(jdbc.queryForList(eq(sql + " LIMIT 2"), any(MapSqlParameterSource.class)))
            .thenReturn(List.of(Map.of("id", "1"), Map.of("id", "2")));

        assertThrows(IllegalStateException.class, () -> manager.findOne(sql, DemoRow.class));
    }

    @Test
    void pageShouldRunCountAndPagedQuery() {
        NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        JdbcQueryManager manager = new JdbcQueryManagerImpl(jdbc, new LimitOffsetJdbcDialect());
        SqlBuilder sql = SqlBuilder.of("select id, name from demo");
        AppPageParam page = new AppPageParam();
        page.setPageIndex(2);
        page.setPageSize(10);

        when(jdbc.queryForObject(
            eq("select count(1) from (select id, name from demo ) as total"),
            any(MapSqlParameterSource.class),
            eq(Long.class)
        )).thenReturn(11L);
        when(jdbc.queryForList(eq("select id, name from demo  limit 10 offset 10"), any(MapSqlParameterSource.class)))
            .thenReturn(List.of(Map.of("id", "2", "name", "paged")));

        AppPageResult<DemoRow> result = manager.page(sql, page, DemoRow.class);

        assertEquals(11L, result.getTotalElements());
        assertEquals("paged", result.getContent().getFirst().getName());
    }

    public static class DemoRow {
        private String id;
        private String name;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }
}
