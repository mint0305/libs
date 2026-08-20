package common.libs.mvc;

import common.libs.model.PageResult;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PageResultTest {
    @Test
    void ofCreatesPageResult() {
        var result = PageResult.of(List.of("a", "b"), 10L);
        assertEquals(2, result.getContent().size());
        assertEquals(10L, result.getTotalElements());
    }
}
