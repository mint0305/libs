package common.libs.model;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class TableSearchRequest {
    private Integer pageIndex;
    private Integer pageSize;
    private String sortField;
    private String sortOrder;
    private List<FilterCondition> filters = new ArrayList<>();
}
