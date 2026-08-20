package common.libs.jdbc;

import common.libs.model.AppPageParam;
import common.libs.model.AppPageResult;

import java.util.List;
import java.util.Optional;

public interface JdbcQueryManager {
    <T> List<T> list(SqlBuilder sql, Class<T> resultType);

    <T> Optional<T> findOne(SqlBuilder sql, Class<T> resultType);

    <T> AppPageResult<T> page(SqlBuilder sql, AppPageParam page, Class<T> resultType);

    long count(SqlBuilder sql);
}
