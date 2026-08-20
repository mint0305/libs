package common.libs.util.excel2.pipeline;

import com.google.common.collect.Maps;
import common.libs.util.JsonUtil;
import common.libs.util.StringUtil;
import common.libs.util.excel2.codec.DefaultValueCodec;
import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.exception.ExcelImportException;
import common.libs.util.excel2.core.CellValueReader;
import common.libs.util.excel2.core.SheetHeaderResolver;
import common.libs.util.excel2.core.WorkbookSupport;
import common.libs.util.excel2.metadata.ExcelMapping;
import common.libs.util.excel2.metadata.MappingMode;
import common.libs.util.excel2.metadata.MetadataCache;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class ImportPipeline {

    @AllArgsConstructor(access = AccessLevel.PRIVATE)
    @Builder
    @Getter
    public static class Config {
        private InputStream inputStream;
        private Workbook workbook;
        private String sheetName;
        @Builder.Default
        private Integer sheetIdx = -1;
        @Builder.Default
        private Integer headerRowNum = -1;
        @Builder.Default
        private Integer dataRowStart = -1;
        @Builder.Default
        private ValueCodec valueCodec = new DefaultValueCodec();
    }

    private static class ColumnBinding {
        private final int colIdx;
        private final String fieldName;
        private final Class<?> fieldType;
        private final boolean required;

        private ColumnBinding(int colIdx, String fieldName, Class<?> fieldType, boolean required) {
            this.colIdx = colIdx;
            this.fieldName = fieldName;
            this.fieldType = fieldType;
            this.required = required;
        }
    }

    public static <T> List<T> importExcel(Class<T> clazz, Config config) {
        String format = "unknown";
        try (WorkbookSupport.WorkbookContext ctx = WorkbookSupport.openWorkbook(config.inputStream, config.workbook)) {
            format = detectWorkbookFormat(ctx.getWorkbook());
            Sheet sheet = WorkbookSupport.selectSheet(ctx.getWorkbook(), config.sheetName, config.sheetIdx);
            return parseSheet(sheet, clazz, config);
        } catch (Exception e) {
            throw new ExcelImportException(StringUtil.sprintf("Template format invalid (%s): %s", format, e.getMessage()), e);
        }
    }

    private static <T> List<T> parseSheet(Sheet sheet, Class<T> clazz, Config config) {
        if (clazz == null) {
            throw new ExcelImportException("Parse excel failed, clazz not specified");
        }

        int headerRowNum = SheetHeaderResolver.resolveHeaderRow(sheet, config.headerRowNum);
        Row headerRow = sheet.getRow(headerRowNum);
        int[] colRange = SheetHeaderResolver.resolveColRange(headerRow);
        int colStart = colRange[0];
        int colEnd = colRange[1];

        int rowEnds = sheet.getPhysicalNumberOfRows();
        int dataRowStart = (config.dataRowStart != null && config.dataRowStart >= 0)
            ? config.dataRowStart
            : headerRowNum + 1;

        ExcelMapping mapping = MetadataCache.getOrCreate(clazz, MappingMode.IMPORT);
        List<ColumnBinding> bindings = resolveBindings(headerRow, colStart, colEnd, mapping);

        List<T> data = new ArrayList<>();
        for (int rowNum = dataRowStart; rowNum < rowEnds; rowNum++) {
            Row row = sheet.getRow(rowNum);
            if (row == null) {
                continue;
            }
            Map<String, Object> record = Maps.newHashMap();
            for (ColumnBinding binding : bindings) {
                Cell cell = row.getCell(binding.colIdx);
                Object raw = CellValueReader.readValue(cell);
                Object value = config.valueCodec.decode(raw, binding.fieldType);
                if (value == null && binding.required) {
                    throw new ExcelImportException(binding.fieldName + " is null in row " + (rowNum + 1));
                }
                record.put(binding.fieldName, value);
            }
            if (record.isEmpty()) {
                continue;
            }
            T convert = JsonUtil.convert(record, clazz);
            data.add(convert);
        }

        return data;
    }

    private static List<ColumnBinding> resolveBindings(Row headerRow, int colStart, int colEnd, ExcelMapping mapping) {
        List<ColumnBinding> bindings = new ArrayList<>();

        for (int colNum = colStart; colNum <= colEnd; colNum++) {
            Cell cell = headerRow.getCell(colNum);
            String title = CellValueReader.readString(cell);
            if (title == null || title.trim().isEmpty()) {
                continue;
            }

            String fieldName = mapping.getFieldByTitle().get(title);
            if (fieldName == null) {
                continue;
            }

            Class<?> fieldType = mapping.getTypeByField().get(fieldName);
            boolean required = Boolean.TRUE.equals(mapping.getRequiredByField().get(fieldName));
            bindings.add(new ColumnBinding(colNum, fieldName, fieldType, required));
        }

        return bindings;
    }

    private static String detectWorkbookFormat(Workbook workbook) {
        if (workbook == null) {
            return "unknown";
        }
        String className = workbook.getClass().getSimpleName().toLowerCase();
        if (className.contains("hssf")) {
            return "xls";
        }
        if (className.contains("xssf")) {
            return "xlsx";
        }
        return "unknown";
    }
}
