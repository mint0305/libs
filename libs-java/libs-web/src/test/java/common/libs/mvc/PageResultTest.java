package common.libs.mvc;

import static org.junit.jupiter.api.Assertions.*;

import common.libs.model.PageResult;
import java.util.List;
import org.junit.jupiter.api.Test;

class PageResultTest {
  @Test
  void ofCreatesPageResult() {
    var result = PageResult.of(List.of("a", "b"), 10L);
    assertEquals(2, result.getContent().size());
    assertEquals(10L, result.getTotalElements());
  }
}
