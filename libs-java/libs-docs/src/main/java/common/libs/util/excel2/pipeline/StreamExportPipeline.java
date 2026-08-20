package common.libs.util.excel2.pipeline;

import common.libs.util.excel2.ExportFormat;
import common.libs.util.excel2.codec.DefaultValueCodec;
import common.libs.util.excel2.exception.ExcelExportException;
import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.core.ExcelConstants;
import common.libs.util.excel2.metadata.ExcelMapping;
import common.libs.util.excel2.metadata.MappingMode;
import common.libs.util.excel2.metadata.MetadataCache;
import common.libs.util.excel2.style.DefaultStyleProvider;
import common.libs.util.excel2.style.StyleProvider;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.xssf.streaming.SXSSFCell;
import org.apache.poi.xssf.streaming.SXSSFRow;
import org.apache.poi.xssf.streaming.SXSSFSheet;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.IOException;
import java.io.OutputStream;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

public class StreamExportPipeline {

    @AllArgsConstructor(access = AccessLevel.PRIVATE)
    @Builder
    @Getter
    public static class Config {
        private OutputStream outputStream;
        private List<?> data;
        private Class<?> clazz;
        private String sheetName;
        private ExportFormat format;
        @Builder.Default
        private Integer headerRowNum = ExcelConstants.DEFAULT_HEADER_ROW;
        @Builder.Default
        private Integer dataRowStart = -1;
        @Builder.Default
        private ValueCodec valueCodec = new DefaultValueCodec();
        @Builder.Default
        private StyleProvider styleProvider = new DefaultStyleProvider();
        @Builder.Default
        private boolean autoSizeColumns = false;
        @Builder.Default
        private Integer rowAccessWindowSize = 100;
    }

    private static class FieldBinding {
        private final String fieldName;
        private final Field field;
        private final int colNum;

        private FieldBinding(String fieldName, Field field, int colNum) {
            this.fieldName = fieldName;
            this.field = field;
            this.colNum = colNum;
        }
    }

    public static void exportExcel(Config config) {
        if (config.getClazz() == null) {
            throw new ExcelExportException("Excel export failed: class not specified");
        }
        if (config.getOutputStream() == null) {
            throw new ExcelExportException("OutputStream is required for streaming export");
        }
        if (config.getFormat() == null) {
            throw new ExcelExportException("Excel export failed: format not specified");
        }

        if (config.getFormat() == ExportFormat.XLS) {
            ExportPipeline.Config normalConfig = ExportPipeline.Config.builder()
                .outputStream(config.getOutputStream())
                .data(config.getData())
                .clazz(config.getClazz())
                .sheetName(config.getSheetName())
                .headerRowNum(config.getHeaderRowNum())
                .dataRowStart(config.getDataRowStart())
                .valueCodec(config.getValueCodec())
                .styleProvider(config.getStyleProvider())
                .autoSizeColumns(config.isAutoSizeColumns())
                .format(ExportFormat.XLS)
                .build();
            ExportPipeline.exportExcel(normalConfig);
            return;
        }

        try (SXSSFWorkbook workbook = new SXSSFWorkbook(null, config.getRowAccessWindowSize())) {
            XSSFWorkbook base = workbook.getXSSFWorkbook();
            export(config, workbook, base);
        } catch (IOException e) {
            throw new ExcelExportException("Generate Excel failed", e);
        }
    }

    private static void export(Config config, SXSSFWorkbook workbook, XSSFWorkbook base) throws IOException {
        ExcelMapping mapping = MetadataCache.getOrCreate(config.getClazz(), MappingMode.EXPORT);
        String sheetName = (config.getSheetName() == null || config.getSheetName().trim().isEmpty())
            ? "sheet_0"
            : config.getSheetName();
        SXSSFSheet sheet = workbook.createSheet(sheetName);

        CellStyle headerStyle = config.getStyleProvider().headerStyle(base);
        CellStyle dataStyle = config.getStyleProvider().dataStyle(base);

        SXSSFRow headerRow = sheet.createRow(config.getHeaderRowNum());
        List<Map.Entry<String, Integer>> headers = new ArrayList<>(mapping.getColNumByTitle().entrySet());
        headers.sort(Comparator.comparingInt(Map.Entry::getValue));
        for (Map.Entry<String, Integer> entry : headers) {
            int colIdx = entry.getValue() - 1;
            SXSSFCell cell = headerRow.createCell(colIdx);
            cell.setCellValue(entry.getKey());
            cell.setCellStyle(headerStyle);
        }

        List<FieldBinding> bindings = resolveFieldBindings(mapping);
        int startRow = (config.getDataRowStart() != null && config.getDataRowStart() >= 0)
            ? config.getDataRowStart()
            : config.getHeaderRowNum() + 1;

        List<?> data = config.getData();
        if (data != null) {
            for (int i = 0; i < data.size(); i++) {
                Object item = data.get(i);
                SXSSFRow row = sheet.createRow(startRow + i);
                for (FieldBinding binding : bindings) {
                    try {
                        Object value = binding.field.get(item);
                        String cellValue = config.getValueCodec().encode(value);
                        SXSSFCell cell = row.createCell(binding.colNum - 1);
                        if (cellValue != null) {
                            cell.setCellValue(cellValue);
                        }
                        cell.setCellStyle(dataStyle);
                    } catch (IllegalAccessException e) {
                        throw new ExcelExportException("Failed to access field: " + binding.fieldName, e);
                    }
                }
            }
        }

        if (config.isAutoSizeColumns()) {
            for (Map.Entry<String, Integer> entry : headers) {
                sheet.autoSizeColumn(entry.getValue() - 1);
            }
        }

        workbook.write(config.getOutputStream());
        workbook.dispose();
    }

    private static List<FieldBinding> resolveFieldBindings(ExcelMapping mapping) {
        List<FieldBinding> bindings = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : mapping.getColNumByField().entrySet()) {
            String fieldName = entry.getKey();
            int colNum = entry.getValue();
            Field field = mapping.getFieldByName().get(fieldName);
            if (field == null) {
                continue;
            }
            field.setAccessible(true);
            bindings.add(new FieldBinding(fieldName, field, colNum));
        }
        bindings.sort(Comparator.comparingInt(o -> o.colNum));
        return bindings;
    }
}
