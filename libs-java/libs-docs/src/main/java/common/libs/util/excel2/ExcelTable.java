package common.libs.util.excel2;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExcelTable {
    private String sheetName;
    private List<Column> columns;
    private List<List<Object>> rows;
    private List<String> errors;
    private List<String> warnings;

    public int getColumnIdx(String key) {
        if (key == null || key.trim().isEmpty()) {
            throw new IllegalArgumentException("column key is required");
        }
        if (columns == null || columns.isEmpty()) {
            return -1;
        }

        for (int i = 0; i < columns.size(); i++) {
            Column column = columns.get(i);
            if (column == null || column.getKey() == null) {
                continue;
            }
            if (key.equals(column.getKey())) {
                return i;
            }
        }
        return -1;
    }

    public List<Object> getByColumnKey(String key) {
        int columnIndex = getColumnIdx(key);
        if (columnIndex < 0) {
            throw new IllegalArgumentException("column key not found: " + key);
        }
        if (rows == null || rows.isEmpty()) {
            return Collections.emptyList();
        }

        List<Object> result = new ArrayList<>(rows.size());
        for (List<Object> row : rows) {
            if (row == null || columnIndex >= row.size()) {
                result.add(null);
                continue;
            }
            result.add(row.get(columnIndex));
        }
        return result;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Column {
        private String title;
        private String key;
        private Class<?> type;
        private String format;
        private Boolean required;
        private Object defaultValue;
    }
}
