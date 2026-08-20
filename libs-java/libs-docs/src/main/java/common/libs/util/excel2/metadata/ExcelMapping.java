package common.libs.util.excel2.metadata;

import java.lang.reflect.Field;
import java.util.Collections;
import java.util.Map;

public class ExcelMapping {

    private final Map<String, Integer> colNumByField;
    private final Map<String, Integer> colNumByTitle;
    private final Map<String, Field> fieldByName;
    private final Map<String, String> titleByField;
    private final Map<String, String> fieldByTitle;
    private final Map<String, Boolean> requiredByField;
    private final Map<String, Class<?>> typeByField;

    ExcelMapping(Map<String, Integer> colNumByField,
                 Map<String, Integer> colNumByTitle,
                 Map<String, Field> fieldByName,
                 Map<String, String> titleByField,
                 Map<String, String> fieldByTitle,
                 Map<String, Boolean> requiredByField,
                 Map<String, Class<?>> typeByField) {
        this.colNumByField = Collections.unmodifiableMap(colNumByField);
        this.colNumByTitle = Collections.unmodifiableMap(colNumByTitle);
        this.fieldByName = Collections.unmodifiableMap(fieldByName);
        this.titleByField = Collections.unmodifiableMap(titleByField);
        this.fieldByTitle = Collections.unmodifiableMap(fieldByTitle);
        this.requiredByField = Collections.unmodifiableMap(requiredByField);
        this.typeByField = Collections.unmodifiableMap(typeByField);
    }

    public Map<String, Integer> getColNumByField() {
        return colNumByField;
    }

    public Map<String, Integer> getColNumByTitle() {
        return colNumByTitle;
    }

    public Map<String, Field> getFieldByName() {
        return fieldByName;
    }

    public Map<String, String> getTitleByField() {
        return titleByField;
    }

    public Map<String, String> getFieldByTitle() {
        return fieldByTitle;
    }

    public Map<String, Boolean> getRequiredByField() {
        return requiredByField;
    }

    public Map<String, Class<?>> getTypeByField() {
        return typeByField;
    }
}
