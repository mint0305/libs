package common.libs.jpa;

import common.libs.jpa.exception.JpaInvalidParamException;
import common.libs.jpa.util.PageUtil;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PageUtilTest {

    @Test
    void validatePageParamsShouldThrowForInvalidInput() {
        assertThrows(JpaInvalidParamException.class, () -> PageUtil.validatePageParams(0, 10));
        assertThrows(JpaInvalidParamException.class, () -> PageUtil.validatePageParams(1, 0));
    }

    @Test
    void validatePageParamsShouldPassForValidInput() {
        assertDoesNotThrow(() -> PageUtil.validatePageParams(1, 20));
    }
}
