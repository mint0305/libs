package common.libs.util.excel2;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Builder
@Getter
public class ImportResult {
    private List<?> rows;
    private ExcelTable table;
    private ImportStats stats;
    private List<String> errors;
}
