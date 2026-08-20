package common.libs.mvc;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PageParamTest {
    @Test
    void defaultsAreSensible() {
        var param = new PageParam();
        assertEquals(1, param.getPageIndex());
        assertEquals(20, param.getPageSize());
        assertEquals(0, param.getOffset());
        assertEquals(20, param.getLimit());
    }

    @Test
    void offsetCalculation() {
        var param = new PageParam();
        param.setPageIndex(3);
        param.setPageSize(15);
        assertEquals(30, param.getOffset());
        assertEquals(15, param.getLimit());
    }
}
