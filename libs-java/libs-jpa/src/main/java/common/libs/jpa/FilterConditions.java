package common.libs.jpa;

import common.libs.jpa.condition.Condition;
import common.libs.jpa.condition.Conditions;
import common.libs.jpa.condition.QueryBuilder;
import common.libs.model.AppPageParam;
import common.libs.model.FilterCondition;
import common.libs.model.FilterOp;
import common.libs.model.TableSearchRequest;
import common.libs.util.BeanUtil;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class FilterConditions {

    public static <E> void apply(
        QueryBuilder<E> spec,
        List<FilterCondition> filters,
        Class<E> entityClass,
        Set<String> allowedFields
    ) {
        if (filters == null || filters.isEmpty()) {
            return;
        }

        Set<String> entityFields = BeanUtil.getPropertyNames(entityClass);

        for (FilterCondition filter : filters) {
            if (filter == null || filter.getField() == null || filter.getOp() == null) {
                continue;
            }

            String field = filter.getField();

            if (!allowedFields.contains(field)) {
                log.debug("Filter field '{}' not in allowlist, skipping", field);
                continue;
            }

            if (!entityFields.contains(field)) {
                log.warn("Filter field '{}' not found on entity {}, skipping", field, entityClass.getSimpleName());
                continue;
            }

            FilterCondition coerced = coerceFilterValue(entityClass, field, filter);
            applyFilter(spec, coerced);
        }
    }

    public static AppPageParam toPageParam(TableSearchRequest request) {
        AppPageParam param = new AppPageParam();
        param.setPageIndex(request.getPageIndex());
        param.setPageSize(request.getPageSize());
        return param.normalizeOrDefault();
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private static <E> void applyFilter(QueryBuilder<E> spec, FilterCondition filter) {
        FilterOp op = filter.getOp();
        String field = filter.getField();

        Condition<E> condition = switch (op) {
            case eq -> Conditions.eq(field, filter.getValue());
            case ne -> Conditions.ne(field, filter.getValue());
            case contains -> Conditions.like(field, String.valueOf(filter.getValue()));
            case between -> Conditions.between(field, (Comparable) filter.getStartValue(), (Comparable) filter.getEndValue());
            case in -> Conditions.in(field, filter.getValues());
            case ge -> Conditions.ge(field, (Comparable) filter.getValue());
            case le -> Conditions.le(field, (Comparable) filter.getValue());
            case isNull -> Conditions.isNull(field);
            case isNotNull -> Conditions.isNotNull(field);
        };

        spec.addCondition(condition);
    }

    private static Object coerce(Object value, Class<?> fieldType) {
        if (value == null || fieldType.isInstance(value)) {
            return value;
        }

        String strValue = String.valueOf(value);

        if (fieldType == Boolean.class || fieldType == boolean.class) {
            if (value instanceof String s) {
                return Boolean.parseBoolean(s);
            }
            if (value instanceof Boolean b) {
                return b;
            }
        }

        if (fieldType == Integer.class || fieldType == int.class) {
            if (value instanceof String s) {
                return Integer.parseInt(s);
            }
            if (value instanceof Number n) {
                return n.intValue();
            }
        }

        if (fieldType == Long.class || fieldType == long.class) {
            if (value instanceof String s) {
                return Long.parseLong(s);
            }
            if (value instanceof Number n) {
                return n.longValue();
            }
        }

        if (fieldType == Double.class || fieldType == double.class) {
            if (value instanceof String s) {
                return Double.parseDouble(s);
            }
            if (value instanceof Number n) {
                return n.doubleValue();
            }
        }

        if (fieldType == Float.class || fieldType == float.class) {
            if (value instanceof String s) {
                return Float.parseFloat(s);
            }
            if (value instanceof Number n) {
                return n.floatValue();
            }
        }

        if (fieldType == Short.class || fieldType == short.class) {
            if (value instanceof String s) {
                return Short.parseShort(s);
            }
            if (value instanceof Number n) {
                return n.shortValue();
            }
        }

        if (fieldType == Byte.class || fieldType == byte.class) {
            if (value instanceof String s) {
                return Byte.parseByte(s);
            }
            if (value instanceof Number n) {
                return n.byteValue();
            }
        }

        if (fieldType == BigDecimal.class) {
            if (value instanceof String s) {
                return new BigDecimal(s);
            }
            if (value instanceof Number n) {
                return BigDecimal.valueOf(n.doubleValue());
            }
        }

        if (fieldType.isEnum()) {
            if (value instanceof String s) {
                return Enum.valueOf((Class<? extends Enum>) fieldType, s);
            }
        }

        throw new IllegalArgumentException(
            "Cannot coerce value '" + strValue + "' (type " + value.getClass().getSimpleName() + ") to target field type " + fieldType.getSimpleName());
    }

    private static FilterCondition coerceFilterValue(Class<?> entityClass, String fieldName, FilterCondition filter) {
        Class<?> resolvedType = BeanUtil.getPropertyType(entityClass, fieldName);
        Class<?> fieldType = resolvedType != null ? resolvedType : Object.class;

        Object value = coerce(filter.getValue(), fieldType);
        List<Object> values = filter.getValues();
        List<Object> coercedValues = values != null
            ? values.stream().map(v -> coerce(v, fieldType)).toList()
            : null;
        Object startValue = coerce(filter.getStartValue(), fieldType);
        Object endValue = coerce(filter.getEndValue(), fieldType);

        FilterCondition coerced = new FilterCondition();
        coerced.setField(filter.getField());
        coerced.setOp(filter.getOp());
        coerced.setValue(value);
        coerced.setValues(coercedValues);
        coerced.setStartValue(startValue);
        coerced.setEndValue(endValue);
        return coerced;
    }
}
