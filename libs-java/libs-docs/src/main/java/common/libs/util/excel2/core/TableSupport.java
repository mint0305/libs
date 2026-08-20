package common.libs.util.excel2.core;

import common.libs.util.excel2.ExcelTable;
import common.libs.util.excel2.codec.ValueCodec;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class TableSupport {

    private TableSupport() {
    }

    public static List<ExcelTable.Column> mergeColumns(List<String> headerTitles, List<ExcelTable.Column> declared) {
        List<ExcelTable.Column> columns = new ArrayList<>();
        Map<String, ExcelTable.Column> declaredByTitle = new HashMap<>();
        if (declared != null) {
            for (ExcelTable.Column column : declared) {
                if (column != null && column.getTitle() != null) {
                    declaredByTitle.put(column.getTitle(), column);
                }
            }
        }

        for (String title : headerTitles) {
            ExcelTable.Column found = declaredByTitle.get(title);
            if (found == null) {
                columns.add(ExcelTable.Column.builder().title(title).build());
            } else {
                columns.add(ExcelTable.Column.builder()
                    .title(title)
                    .key(found.getKey())
                    .type(found.getType())
                    .format(found.getFormat())
                    .required(found.getRequired())
                    .defaultValue(found.getDefaultValue())
                    .build());
            }
        }

        return columns;
    }

    public static Object convertValue(ValueCodec codec, Object rawValue, ExcelTable.Column column) {
        if (column == null || column.getType() == null) {
            return rawValue;
        }
        return codec.decode(rawValue, column.getType());
    }

    public static boolean isMissing(Object value) {
        if (value == null) {
            return true;
        }
        if (value instanceof String) {
            return ((String) value).trim().isEmpty();
        }
        return false;
    }
}
