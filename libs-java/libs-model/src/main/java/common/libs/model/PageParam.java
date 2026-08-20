package common.libs.model;

import lombok.Data;

/**
 * Standard pagination request parameters.
 */
@Data
public class PageParam {
    private int pageIndex = 1;
    private int pageSize = 20;

    public int getOffset() {
        return (pageIndex - 1) * pageSize;
    }

    public int getLimit() {
        return pageSize;
    }
}
