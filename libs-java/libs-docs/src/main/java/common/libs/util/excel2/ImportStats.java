package common.libs.util.excel2;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ImportStats {
    private int totalRows;
    private int processedRows;
    private int skippedRows;
    private int errorRows;
}
