package common.libs.util.excel2;

import common.libs.util.excel2.codec.DefaultValueCodec;
import common.libs.util.excel2.codec.ValueCodec;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.apache.poi.ss.usermodel.Workbook;

import java.io.InputStream;
import java.util.List;
import java.util.function.Consumer;

@AllArgsConstructor
@Builder
@Getter
public class ImportConfig {
    private InputStream inputStream;
    private Workbook workbook;
    @Builder.Default
    private ImportMode mode = ImportMode.ANNOTATION;
    private String sheetName;
    @Builder.Default
    private Integer sheetIdx = 0;
    @Builder.Default
    private Integer headerRowNum = -1;
    @Builder.Default
    private Integer dataRowStart = -1;
    @Builder.Default
    private ValueCodec valueCodec = new DefaultValueCodec();
    private Class<?> targetClass;
    private List<ExcelTable.Column> columns;
    private Consumer<?> rowConsumer;
    @Builder.Default
    private boolean collectRows = false;
}
