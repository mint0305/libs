package common.libs.model;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import org.junit.jupiter.api.Test;

class TableSearchRequestTest {

  @Test
  void defaultsToEmptyFilters() {
    TableSearchRequest req = new TableSearchRequest();
    assertNotNull(req.getFilters());
    assertTrue(req.getFilters().isEmpty());
  }

  @Test
  void gettersAndSettersWork() {
    TableSearchRequest req = new TableSearchRequest();
    req.setPageIndex(3);
    req.setPageSize(50);
    req.setSortField("name");
    req.setSortOrder("desc");
    req.setFilters(List.of(FilterCondition.ofValue("name", FilterOp.eq, "test")));

    assertEquals(3, req.getPageIndex());
    assertEquals(50, req.getPageSize());
    assertEquals("name", req.getSortField());
    assertEquals("desc", req.getSortOrder());
    assertEquals(1, req.getFilters().size());
    assertEquals("name", req.getFilters().get(0).getField());
  }
}
