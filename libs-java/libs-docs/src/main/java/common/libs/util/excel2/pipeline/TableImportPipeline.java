package common.libs.util.excel2.pipeline;

import common.libs.util.excel2.ExcelTable;
import common.libs.util.excel2.codec.DefaultValueCodec;
import common.libs.util.excel2.exception.ExcelImportException;
import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.core.CellValueReader;
import common.libs.util.excel2.core.SheetHeaderResolver;
import common.libs.util.excel2.core.TableSupport;
import common.libs.util.excel2.core.WorkbookSupport;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class TableImportPipeline {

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
        private List<ExcelTable.Column> columns;
    }

    private static class ColumnBinding {
        private final int colIdx;
        private final ExcelTable.Column column;

        private ColumnBinding(int colIdx, ExcelTable.Column column) {
            this.colIdx = colIdx;
            this.column = column;
        }
    }

    public static ExcelTable importTable(Config config) {
        try (WorkbookSupport.WorkbookContext ctx = WorkbookSupport.openWorkbook(config.inputStream, config.workbook)) {
            Sheet sheet = WorkbookSupport.selectSheet(ctx.getWorkbook(), config.sheetName, config.sheetIdx);
            return parseSheet(sheet, config);
        } catch (Exception e) {
            throw new ExcelImportException("Dynamic import failed: " + e.getMessage(), e);
        }
    }

    private static ExcelTable parseSheet(Sheet sheet, Config config) {
        int headerRowNum = SheetHeaderResolver.resolveHeaderRow(sheet, config.headerRowNum);
        Row headerRow = sheet.getRow(headerRowNum);
        int[] colRange = SheetHeaderResolver.resolveColRange(headerRow);
        int colStart = colRange[0];
        int colEnd = colRange[1];

        List<String> errors = new ArrayList<>();
        List<ColumnBinding> bindings = resolveBindings(headerRow, colStart, colEnd, config.columns, errors);
        List<ExcelTable.Column> columns = new ArrayList<>();
        for (ColumnBinding binding : bindings) {
            columns.add(binding.column);
        }
        List<List<Object>> rows = new ArrayList<>();

        int rowEnds = sheet.getPhysicalNumberOfRows();
        int dataRowStart = (config.dataRowStart != null && config.dataRowStart >= 0)
            ? config.dataRowStart
            : headerRowNum + 1;

        for (int rowNum = dataRowStart; rowNum < rowEnds; rowNum++) {
            Row row = sheet.getRow(rowNum);
            if (row == null) {
                continue;
            }
            List<Object> values = new ArrayList<>();
            boolean allBlank = true;

            for (ColumnBinding binding : bindings) {
                ExcelTable.Column column = binding.column;
                Object rawValue = binding.colIdx < 0 ? null : CellValueReader.readValue(row.getCell(binding.colIdx));
                Object value = TableSupport.convertValue(config.valueCodec, rawValue, column);
                boolean missing = TableSupport.isMissing(value);
                if (missing && column.getDefaultValue() != null) {
                    value = column.getDefaultValue();
                    missing = false;
                }
                if (missing && Boolean.TRUE.equals(column.getRequired())) {
                    errors.add("Row " + (rowNum + 1) + " column '" + column.getTitle() + "' is required");
                }

                if (!TableSupport.isMissing(value)) {
                    allBlank = false;
                }
                values.add(value);
            }

            if (!allBlank) {
                rows.add(values);
            }
        }

        return ExcelTable.builder()
            .sheetName(sheet.getSheetName())
            .columns(columns)
            .rows(rows)
            .errors(errors.isEmpty() ? null : errors)
            .build();
    }

    private static List<ColumnBinding> resolveBindings(Row headerRow, int colStart, int colEnd, List<ExcelTable.Column> declared, List<String> errors) {
        List<ColumnBinding> bindings = new ArrayList<>();
        Map<String, Integer> colIdxByTitle = new LinkedHashMap<>();

        for (int colNum = colStart; colNum <= colEnd; colNum++) {
            String title = CellValueReader.readString(headerRow.getCell(colNum));
            if (title == null) {
                continue;
            }
            String normalized = title.trim();
            if (!normalized.isEmpty() && !colIdxByTitle.containsKey(normalized)) {
                colIdxByTitle.put(normalized, colNum);
            }
        }

        if (declared != null && !declared.isEmpty()) {
            for (ExcelTable.Column column : declared) {
                if (column == null || column.getTitle() == null || column.getTitle().trim().isEmpty()) {
                    continue;
                }
                String title = column.getTitle().trim();
                Integer colIdx = colIdxByTitle.get(title);
                if (colIdx == null) {
                    errors.add("Column header '" + title + "' not found");
                }
                bindings.add(new ColumnBinding(colIdx == null ? -1 : colIdx, copyColumn(column, title)));
            }
            return bindings;
        }

        for (Map.Entry<String, Integer> entry : colIdxByTitle.entrySet()) {
            bindings.add(new ColumnBinding(entry.getValue(), ExcelTable.Column.builder().title(entry.getKey()).build()));
        }
        return bindings;
    }

    private static ExcelTable.Column copyColumn(ExcelTable.Column source, String normalizedTitle) {
        return ExcelTable.Column.builder()
            .title(normalizedTitle)
            .key(source.getKey())
            .type(source.getType())
            .format(source.getFormat())
            .required(source.getRequired())
            .defaultValue(source.getDefaultValue())
            .build();
    }
}
