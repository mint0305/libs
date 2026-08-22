package common.libs.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class AppPageParamTest {
  @Test
  void shouldRejectInvalidPageValues() {
    AppPageParam param = new AppPageParam();
    param.setPageIndex(0);
    param.setPageSize(null);

    assertThrows(IllegalArgumentException.class, param::normalizeOrDefault);
  }

  @Test
  void shouldKeepPositiveValues() {
    AppPageParam param = new AppPageParam();
    param.setPageIndex(2);
    param.setPageSize(25);

    param.normalizeOrDefault();

    assertEquals(2, param.getPageIndex());
    assertEquals(25, param.getPageSize());
  }
}
