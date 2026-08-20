package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ExportFormat;
import common.libs.util.excel2.exception.ExcelExportException;
import org.apache.commons.lang3.StringUtils;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

public class TableExporter {

    public static class TableBook {
        private final List<SheetBuilder> sheets = new ArrayList<>();

        public SheetBuilder sheet(String... headers) {
            SheetBuilder builder = new SheetBuilder(this, headers);
            sheets.add(builder);
            return builder;
        }

        public void toExcel(OutputStream outputStream, ExportFormat format) {
            try (Workbook workbook = createWorkbook(format)) {
                for (int i = 0; i < sheets.size(); i++) {
                    createSheet(workbook, sheets.get(i), i);
                }
                workbook.write(outputStream);
            } catch (IOException e) {
                throw new ExcelExportException("Failed to generate Excel data stream", e);
            }
        }

        private Workbook createWorkbook(ExportFormat format) {
            if (format == null) {
                throw new ExcelExportException("Export format is required");
            }
            if (format == ExportFormat.XLS) {
                return new HSSFWorkbook();
            }
            if (format == ExportFormat.XLSX) {
                return new XSSFWorkbook();
            }
            throw new ExcelExportException("Unsupported export format: " + format);
        }

        private void createSheet(Workbook workbook, SheetBuilder sheetBuilder, int order) {
            String sheetName = sheetBuilder.name;
            if (StringUtils.isBlank(sheetName)) {
                sheetName = "sheet_" + order;
            }
            Sheet sheet = workbook.createSheet(sheetName);

            int rowIndex = 0;
            Row headerRow = sheet.createRow(rowIndex++);
            for (int i = 0; i < sheetBuilder.headers.size(); i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(sheetBuilder.headers.get(i));
            }

            for (List<Object> row : sheetBuilder.rows) {
                Row excelRow = sheet.createRow(rowIndex++);
                for (int i = 0; i < row.size(); i++) {
                    Object value = row.get(i);
                    if (value == null) {
                        continue;
                    }
                    Cell cell = excelRow.createCell(i);
                    cell.setCellValue(value.toString());
                }
            }

            for (int i = 0; i < sheetBuilder.headers.size(); i++) {
                sheet.autoSizeColumn(i);
            }
        }
    }

    public static class SheetBuilder {
        private final TableBook tableBook;
        private final List<String> headers = new ArrayList<>();
        private final List<List<Object>> rows = new ArrayList<>();
        private String name;

        private SheetBuilder(TableBook tableBook, String... headers) {
            this.tableBook = tableBook;
            for (String header : headers) {
                this.headers.add(header);
            }
        }

        public SheetBuilder name(String name) {
            this.name = name;
            return this;
        }

        public SheetBuilder append(Object... values) {
            List<Object> row = new ArrayList<>();
            for (Object value : values) {
                row.add(value);
            }
            rows.add(row);
            return this;
        }

        public void toExcel(OutputStream outputStream, ExportFormat format) {
            tableBook.toExcel(outputStream, format);
        }

        public void toLocalFile(String path) {
            try (FileOutputStream fileOutputStream = new FileOutputStream(path)) {
                ExportFormat format = resolveFormat(path);
                tableBook.toExcel(fileOutputStream, format);
            } catch (IOException e) {
                throw new ExcelExportException("Failed to write Excel to file: " + path, e);
            }
        }

        private ExportFormat resolveFormat(String path) {
            if (path == null) {
                throw new ExcelExportException("Failed to infer export format from null path");
            }
            String lower = path.toLowerCase();
            if (lower.endsWith(".xls")) {
                return ExportFormat.XLS;
            }
            if (lower.endsWith(".xlsx")) {
                return ExportFormat.XLSX;
            }
            throw new ExcelExportException("Unsupported file extension, expected .xls or .xlsx: " + path);
        }
    }

    public static TableBook book() {
        return new TableBook();
    }
}
