package common.libs.util.excel2.core;

import common.libs.util.excel2.exception.ExcelImportException;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;

import java.util.ArrayList;
import java.util.List;

public final class SheetHeaderResolver {

    private SheetHeaderResolver() {
    }

    public static int resolveHeaderRow(Sheet sheet, Integer headerRowNum) {
        if (headerRowNum != null && headerRowNum >= 0) {
            return headerRowNum;
        }
        int max = Math.min(ExcelConstants.MAX_HEADER_SEARCH_ROWS, sheet.getPhysicalNumberOfRows());
        for (int i = 0; i < max; i++) {
            Row row = sheet.getRow(i);
            if (row == null) {
                continue;
            }
            for (Cell cell : row) {
                if (!CellValueReader.isBlank(cell)) {
                    return i;
                }
            }
        }
        throw new ExcelImportException("Can not determine header row number");
    }

    public static int[] resolveColRange(Row row) {
        if (row == null) {
            throw new ExcelImportException("Parse header failed, row is null");
        }

        int first = -1;
        int last = -1;

        for (int i = 0; i < ExcelConstants.MAX_COLUMNS; i++) {
            Cell cell = row.getCell(i);
            if (!CellValueReader.isBlank(cell)) {
                if (first < 0) {
                    first = i;
                }
                last = i;
            }
        }

        if (first < 0 || last < 0) {
            throw new ExcelImportException("Parse header failed, no data");
        }

        return new int[]{first, last};
    }

    public static List<String> readHeaderTitles(Row headerRow, int colStart, int colEnd) {
        List<String> titles = new ArrayList<>();
        for (int colNum = colStart; colNum <= colEnd; colNum++) {
            Cell cell = headerRow.getCell(colNum);
            String title = CellValueReader.readString(cell);
            titles.add(title == null ? "" : title.trim());
        }
        return titles;
    }
}
