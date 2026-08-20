package common.libs.util.excel2.core;

import common.libs.util.excel2.exception.ExcelImportException;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;

import java.io.IOException;
import java.io.InputStream;

public final class WorkbookSupport {

    private WorkbookSupport() {
    }

    public static class WorkbookContext implements AutoCloseable {
        private final Workbook workbook;
        private final boolean closeable;

        public WorkbookContext(Workbook workbook, boolean closeable) {
            this.workbook = workbook;
            this.closeable = closeable;
        }

        public Workbook getWorkbook() {
            return workbook;
        }

        @Override
        public void close() throws IOException {
            if (closeable && workbook != null) {
                workbook.close();
            }
        }
    }

    public static WorkbookContext openWorkbook(InputStream inputStream, Workbook workbook) throws IOException {
        if (inputStream != null) {
            return new WorkbookContext(WorkbookFactory.create(inputStream), true);
        }
        if (workbook != null) {
            return new WorkbookContext(workbook, false);
        }
        throw new ExcelImportException("No input stream or workbook specified");
    }

    public static Sheet selectSheet(Workbook workbook, String sheetName, Integer sheetIdx) {
        if (workbook == null) {
            throw new ExcelImportException("Workbook is null");
        }
        if (sheetName != null && !sheetName.trim().isEmpty()) {
            Sheet sheet = workbook.getSheet(sheetName);
            if (sheet == null) {
                throw new ExcelImportException("Sheet not found by name: " + sheetName);
            }
            return sheet;
        }
        if (sheetIdx != null && sheetIdx >= 0) {
            if (sheetIdx >= workbook.getNumberOfSheets()) {
                throw new ExcelImportException("Sheet index out of range: " + sheetIdx);
            }
            return workbook.getSheetAt(sheetIdx);
        }
        if (workbook.getNumberOfSheets() <= 0) {
            throw new ExcelImportException("Workbook has no sheets");
        }
        return workbook.getSheetAt(0);
    }
}
