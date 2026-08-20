package common.libs.util.excel2.core.sax;

import common.libs.util.JsonUtil;
import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.exception.ExcelImportException;
import common.libs.util.excel2.metadata.ExcelMapping;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

public class RowMappingHandler<T> {

    private final Class<T> clazz;
    private final ExcelMapping mapping;
    private final ValueCodec valueCodec;
    private final Consumer<T> rowConsumer;
    private final int headerRowNum;
    private final int dataRowStart;
    private final int maxHeaderSearchRows;

    private final Map<Integer, String> cellValues = new HashMap<>();
    private List<ColumnBinding> bindings;
    private int resolvedHeaderRow = -1;

    public RowMappingHandler(Class<T> clazz,
                             ExcelMapping mapping,
                             ValueCodec valueCodec,
                             Consumer<T> rowConsumer,
                             int headerRowNum,
                             int dataRowStart,
                             int maxHeaderSearchRows) {
        this.clazz = clazz;
        this.mapping = mapping;
        this.valueCodec = valueCodec;
        this.rowConsumer = rowConsumer;
        this.headerRowNum = headerRowNum;
        this.dataRowStart = dataRowStart;
        this.maxHeaderSearchRows = maxHeaderSearchRows;
    }

    public void startRow(int rowNum) {
        cellValues.clear();
    }

    public void cell(int colIdx, String formattedValue) {
        cellValues.put(colIdx, formattedValue);
    }

    public void endRow(int rowNum) {
        if (bindings == null) {
            if (isHeaderRow(rowNum)) {
                resolveBindings();
                resolvedHeaderRow = rowNum;
            }
            return;
        }

        int startRow = dataRowStart >= 0 ? dataRowStart : resolvedHeaderRow + 1;
        if (rowNum < startRow) {
            return;
        }

        Map<String, Object> record = new HashMap<>();
        for (ColumnBinding binding : bindings) {
            String rawValue = cellValues.get(binding.colIdx);
            Object decoded = valueCodec.decode(rawValue, binding.fieldType);
            if (decoded == null && binding.required) {
                throw new ExcelImportException(binding.fieldName + " is null in row " + (rowNum + 1));
            }
            record.put(binding.fieldName, decoded);
        }

        if (!record.isEmpty()) {
            T item = JsonUtil.convert(record, clazz);
            rowConsumer.accept(item);
        }
    }

    private boolean isHeaderRow(int rowNum) {
        if (headerRowNum >= 0) {
            return rowNum == headerRowNum;
        }
        if (rowNum >= maxHeaderSearchRows) {
            return false;
        }
        return cellValues.values().stream().anyMatch(v -> v != null && !v.trim().isEmpty());
    }

    private void resolveBindings() {
        List<ColumnBinding> list = new ArrayList<>();
        for (Map.Entry<Integer, String> entry : cellValues.entrySet()) {
            String title = entry.getValue();
            if (title == null || title.trim().isEmpty()) {
                continue;
            }
            String fieldName = mapping.getFieldByTitle().get(title);
            if (fieldName == null) {
                continue;
            }
            Class<?> fieldType = mapping.getTypeByField().get(fieldName);
            boolean required = Boolean.TRUE.equals(mapping.getRequiredByField().get(fieldName));
            list.add(new ColumnBinding(entry.getKey(), fieldName, fieldType, required));
        }
        bindings = list;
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
}
