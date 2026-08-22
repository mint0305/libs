package common.libs.util.excel2;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ImportResult {
  private List<?> rows;
  private ExcelTable table;
  private ImportStats stats;
  private List<String> errors;
}
