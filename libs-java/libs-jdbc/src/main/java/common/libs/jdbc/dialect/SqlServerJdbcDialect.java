package common.libs.jdbc.dialect;

public class SqlServerJdbcDialect implements JdbcDialect {
    @Override
    public String pageSql(String sql, int pageIndex, int pageSize) {
        int safePageSize = Math.max(pageSize, 1);
        int offset = (Math.max(pageIndex, 1) - 1) * safePageSize;
        return sql + " offset " + offset + " rows fetch next " + safePageSize + " rows only";
    }
}
