package common.libs.util.excel2.metadata;

import common.libs.util.excel2.exception.ExcelImportException;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

public final class MappingValidator {

    private MappingValidator() {
    }

    public static void validate(Map<String, Integer> colNumByField,
                                Map<String, Integer> colNumByTitle,
                                Map<String, String> titleByField) {
        Set<Integer> cols = new HashSet<>();
        for (Map.Entry<String, Integer> entry : colNumByField.entrySet()) {
            Integer col = entry.getValue();
            if (col == null) {
                continue;
            }
            if (!cols.add(col)) {
                throw new ExcelImportException("Duplicate colNum in mapping: " + col);
            }
        }

        Set<String> titles = new HashSet<>();
        for (String title : titleByField.values()) {
            if (title == null) {
                continue;
            }
            if (!titles.add(title)) {
                throw new ExcelImportException("Duplicate title in mapping: " + title);
            }
        }

        for (Map.Entry<String, Integer> entry : colNumByTitle.entrySet()) {
            String title = entry.getKey();
            Integer colNum = entry.getValue();
            if (colNum == null) {
                continue;
            }
            // Find the field that maps to this title
            String expectedField = null;
            for (Map.Entry<String, String> te : titleByField.entrySet()) {
                if (title.equals(te.getValue())) {
                    expectedField = te.getKey();
                    break;
                }
            }
            if (expectedField == null) {
                throw new ExcelImportException("colNumByTitle contains title '" + title + "' not found in titleByField");
            }
            Integer expectedCol = colNumByField.get(expectedField);
            if (expectedCol == null || !expectedCol.equals(colNum)) {
                throw new ExcelImportException("colNumByTitle[" + title + "]=" + colNum
                    + " inconsistent with colNumByField[" + expectedField + "]=" + expectedCol);
            }
        }
    }
}
