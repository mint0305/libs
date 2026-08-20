package common.libs.jdbc;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SqlBuilderTest {
    @Test
    void appendShouldConvertPlaceholdersToNamedParameters() {
        SqlBuilder sql = SqlBuilder.of("select * from demo where 1 = 1")
            .append("and id = ?", 10)
            .append("and status = ?", "ACTIVE");

        assertEquals("select * from demo where 1 = 1 and id = :p0 and status = :p1 ", sql.toString());
        assertEquals(10, sql.params().get("p0"));
        assertEquals("ACTIVE", sql.params().get("p1"));
    }

    @Test
    void appendIfNotBlankShouldSkipBlankValue() {
        SqlBuilder sql = SqlBuilder.of("select * from demo")
            .appendIfNotBlank("where name like ?", " ");

        assertEquals("select * from demo ", sql.toString());
        assertEquals(0, sql.params().size());
    }

    @Test
    void appendShouldRejectMismatchedParameterCount() {
        SqlBuilder sql = SqlBuilder.of("select * from demo");

        assertThrows(IllegalArgumentException.class, () -> sql.append("where id = ? and status = ?", 1));
    }
}
