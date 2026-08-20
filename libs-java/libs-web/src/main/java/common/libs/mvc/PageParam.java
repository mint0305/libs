package common.libs.mvc;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

/**
 * Standard pagination request parameters.
 */
@Data
public class PageParam {
    @Min(1)
    private int pageIndex = 1;

    @Min(1)
    @Max(200)
    private int pageSize = 20;

    public int getOffset() {
        return (pageIndex - 1) * pageSize;
    }

    public int getLimit() {
        return pageSize;
    }
}
