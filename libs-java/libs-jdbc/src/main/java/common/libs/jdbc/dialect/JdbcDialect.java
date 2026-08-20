package common.libs.jdbc.dialect;

public interface JdbcDialect {
    String pageSql(String sql, int pageIndex, int pageSize);

    default String countSql(String sql) {
        return "select count(1) from (" + sql + ") as total";
    }
}
