package common.libs.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Standard paginated response.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PageResult<T> {
    private List<T> content;
    private long totalElements;

    public static <T> PageResult<T> of(List<T> content, long totalElements) {
        return new PageResult<>(content, totalElements);
    }
}
