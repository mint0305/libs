package common.libs.jdbc.dialect;

public class LimitOffsetJdbcDialect implements JdbcDialect {
    @Override
    public String pageSql(String sql, int pageIndex, int pageSize) {
        int safePageSize = Math.max(pageSize, 1);
        int offset = (Math.max(pageIndex, 1) - 1) * safePageSize;
        return sql + " limit " + safePageSize + " offset " + offset;
    }
}
