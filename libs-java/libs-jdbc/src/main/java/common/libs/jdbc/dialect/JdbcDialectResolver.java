package common.libs.jdbc.dialect;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

public final class JdbcDialectResolver {
    private JdbcDialectResolver() {
    }

    public static JdbcDialect resolve(DataSource dataSource) {
        if (dataSource == null) {
            return new LimitOffsetJdbcDialect();
        }
        try (Connection conn = dataSource.getConnection()) {
            String productName = conn.getMetaData().getDatabaseProductName().toLowerCase();
            if (productName.contains("sql server") || productName.contains("microsoft")) {
                return new SqlServerJdbcDialect();
            }
            return new LimitOffsetJdbcDialect();
        } catch (SQLException e) {
            return new LimitOffsetJdbcDialect();
        }
    }
}
