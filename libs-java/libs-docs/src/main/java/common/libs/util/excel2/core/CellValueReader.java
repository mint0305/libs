package common.libs.util.excel2.core;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.DateUtil;

public final class CellValueReader {

    private static final DataFormatter FORMATTER = new DataFormatter();

    private CellValueReader() {
    }

    public static boolean isBlank(Cell cell) {
        if (cell == null) {
            return true;
        }
        try {
            String value = FORMATTER.formatCellValue(cell);
            return value == null || value.trim().isEmpty();
        } catch (Exception e) {
            return true;
        }
    }

    public static Object readValue(Cell cell) {
        if (cell == null) {
            return null;
        }

        try {
            switch (cell.getCellType()) {
                case NUMERIC:
                    if (DateUtil.isCellDateFormatted(cell)) {
                        return cell.getDateCellValue();
                    }
                    return cell.getNumericCellValue();
                case BOOLEAN:
                    return cell.getBooleanCellValue();
                case FORMULA:
                    try {
                        switch (cell.getCachedFormulaResultType()) {
                            case NUMERIC:
                                if (DateUtil.isCellDateFormatted(cell)) {
                                    return cell.getDateCellValue();
                                }
                                return cell.getNumericCellValue();
                            case BOOLEAN:
                                return cell.getBooleanCellValue();
                            default:
                                return FORMATTER.formatCellValue(cell);
                        }
                    } catch (Exception e) {
                        return FORMATTER.formatCellValue(cell);
                    }
                case STRING:
                    return cell.getStringCellValue();
                case BLANK:
                    return null;
                default:
                    return FORMATTER.formatCellValue(cell);
            }
        } catch (Exception e) {
            return null;
        }
    }

    public static String readString(Cell cell) {
        if (cell == null) {
            return null;
        }
        try {
            return FORMATTER.formatCellValue(cell);
        } catch (Exception e) {
            return null;
        }
    }
}
