package common.libs.mvc;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class ApiResponseTest {
  @Test
  void okWithData() {
    var resp = ApiResponse.ok("hello");
    assertEquals("hello", resp.getData());
  }

  @Test
  void okWithoutData() {
    var resp = ApiResponse.ok();
    assertNull(resp.getData());
  }
}
