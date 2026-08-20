package common.libs.jdbc;

import common.libs.jdbc.dialect.JdbcDialect;
import common.libs.model.AppPageParam;
import common.libs.model.AppPageResult;
import common.libs.util.MapUtil;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public class JdbcQueryManagerImpl implements JdbcQueryManager {
    private final NamedParameterJdbcTemplate jdbcTemplate;
    private final JdbcDialect dialect;

    public JdbcQueryManagerImpl(NamedParameterJdbcTemplate jdbcTemplate, JdbcDialect dialect) {
        this.jdbcTemplate = jdbcTemplate;
        this.dialect = dialect;
    }

    @Override
    public <T> List<T> list(SqlBuilder sql, Class<T> resultType) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql.toString(), params(sql));
        return MapUtil.convertUnderlineMapListObj(rows, resultType);
    }

    @Override
    public <T> Optional<T> findOne(SqlBuilder sql, Class<T> resultType) {
        String limitedSql = sql.toString() + " LIMIT 2";
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(limitedSql, params(sql));
        List<T> results = MapUtil.convertUnderlineMapListObj(rows, resultType);
        if (results.isEmpty()) {
            return Optional.empty();
        }
        if (results.size() > 1) {
            throw new IllegalStateException("jdbc query returned more than one result for SQL: " + sql.toString());
        }
        return Optional.of(results.getFirst());
    }

    @Override
    public <T> AppPageResult<T> page(SqlBuilder sql, AppPageParam page, Class<T> resultType) {
        AppPageParam normalized = page.normalizeOrDefault();
        long total = count(sql);
        String pageSql = dialect.pageSql(sql.toString(), normalized.safePageIndex(), normalized.safePageSize());
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(pageSql, params(sql));
        return AppPageResult.of(total, MapUtil.convertUnderlineMapListObj(rows, resultType));
    }

    @Override
    public long count(SqlBuilder sql) {
        Long count = jdbcTemplate.queryForObject(dialect.countSql(sql.toString()), params(sql), Long.class);
        return count == null ? 0L : count;
    }

    private MapSqlParameterSource params(SqlBuilder sql) {
        return new MapSqlParameterSource(sql.params());
    }
}
