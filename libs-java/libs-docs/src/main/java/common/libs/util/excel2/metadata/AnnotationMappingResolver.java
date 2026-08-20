package common.libs.util.excel2.metadata;

import common.libs.util.excel2.Excel;
import common.libs.util.excel2.exception.ExcelImportException;

import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.Map;

public class AnnotationMappingResolver {

    public ExcelMapping resolve(Class<?> clazz, MappingMode mode) {
        Map<String, Integer> colNumByField = new HashMap<>();
        Map<String, Integer> colNumByTitle = new HashMap<>();
        Map<String, Field> fieldByName = new HashMap<>();
        Map<String, String> titleByField = new HashMap<>();
        Map<String, String> fieldByTitle = new HashMap<>();
        Map<String, Boolean> requiredByField = new HashMap<>();
        Map<String, Class<?>> typeByField = new HashMap<>();

        for (Field field : clazz.getDeclaredFields()) {
            Excel annotation = field.getAnnotation(Excel.class);
            if (annotation == null) {
                continue;
            }

            String fieldName = field.getName();
            String title = annotation.title();
            int colNum = annotation.colNum();

            if (mode == MappingMode.EXPORT && colNum < 1) {
                throw new ExcelImportException(
                    String.format("Export failed, colNum not defined for field: %s", fieldName));
            }

            if (colNum > 0) {
                colNumByField.put(fieldName, colNum);
                colNumByTitle.put(title, colNum);
            }

            fieldByName.put(fieldName, field);
            titleByField.put(fieldName, title);
            fieldByTitle.put(title, fieldName);
            requiredByField.put(fieldName, annotation.required());
            typeByField.put(fieldName, field.getType());
        }

        MappingValidator.validate(colNumByField, colNumByTitle, titleByField);

        return new ExcelMapping(
            colNumByField,
            colNumByTitle,
            fieldByName,
            titleByField,
            fieldByTitle,
            requiredByField,
            typeByField
        );
    }
}
