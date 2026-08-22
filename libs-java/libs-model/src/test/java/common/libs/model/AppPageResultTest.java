package common.libs.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

class AppPageResultTest {
  @Test
  void shouldCreateResultAndMapContent() {
    AppPageResult<Integer> result = AppPageResult.of(2, List.of(1, 2));

    AppPageResult<String> mapped = result.map(String::valueOf);

    assertEquals(2L, mapped.getTotalElements());
    assertEquals(List.of("1", "2"), mapped.getContent());
  }
}
