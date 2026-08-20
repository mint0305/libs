package common.libs.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppPageParam {
    private Integer pageSize;
    private Integer pageIndex;

    public int safePageSize() {
        if (pageSize == null || pageSize < 1) {
            throw new IllegalArgumentException("pageSize must be >= 1");
        }
        return pageSize;
    }

    public int safePageIndex() {
        if (pageIndex == null || pageIndex < 1) {
            throw new IllegalArgumentException("pageIndex must be >= 1");
        }
        return pageIndex;
    }

    public AppPageParam normalizeOrDefault() {
        this.pageSize = safePageSize();
        this.pageIndex = safePageIndex();
        return this;
    }
}
