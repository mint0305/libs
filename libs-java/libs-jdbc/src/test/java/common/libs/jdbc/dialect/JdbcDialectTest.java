package common.libs.jdbc.dialect;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class JdbcDialectTest {
  @Test
  void limitOffsetDialectShouldBuildPageAndCountSql() {
    JdbcDialect dialect = new LimitOffsetJdbcDialect();

    assertEquals(
        "select * from demo limit 20 offset 40", dialect.pageSql("select * from demo", 3, 20));
    assertEquals(
        "select count(1) from (select * from demo) as total",
        dialect.countSql("select * from demo"));
  }

  @Test
  void sqlServerDialectShouldBuildPageSql() {
    JdbcDialect dialect = new SqlServerJdbcDialect();

    assertEquals(
        "select * from demo offset 40 rows fetch next 20 rows only",
        dialect.pageSql("select * from demo", 3, 20));
  }
}
