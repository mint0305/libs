package common.libs.util.excel2.codec;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

public class DefaultValueCodec implements ValueCodec {

    @Override
    public String encode(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Boolean) {
            return BooleanCodec.toExcelBoolStr((Boolean) value);
        }
        return value.toString();
    }

    @Override
    public Object decode(Object value, Class<?> targetType) {
        if (value == null || targetType == null) {
            return null;
        }

        if (String.class.equals(targetType)) {
            if (value instanceof Number) {
                Number num = (Number) value;
                return new BigDecimal(num.toString()).toPlainString();
            }
            return value.toString();
        }

        if (Boolean.class.equals(targetType) || boolean.class.equals(targetType)) {
            return BooleanCodec.parseBoolean(value.toString());
        }

        if (Integer.class.equals(targetType) || int.class.equals(targetType)) {
            if (value instanceof Number) {
                return ((Number) value).intValue();
            }
            try {
                return Integer.parseInt(value.toString());
            } catch (NumberFormatException e) {
                return null;
            }
        }

        if (Long.class.equals(targetType) || long.class.equals(targetType)) {
            if (value instanceof Number) {
                return ((Number) value).longValue();
            }
            try {
                return Long.parseLong(value.toString());
            } catch (NumberFormatException e) {
                return null;
            }
        }

        if (Double.class.equals(targetType) || double.class.equals(targetType)) {
            if (value instanceof Number) {
                return ((Number) value).doubleValue();
            }
            try {
                return Double.parseDouble(value.toString());
            } catch (NumberFormatException e) {
                return null;
            }
        }

        if (BigDecimal.class.equals(targetType)) {
            if (value instanceof Number) {
                return new BigDecimal(value.toString());
            }
            try {
                return new BigDecimal(value.toString());
            } catch (NumberFormatException e) {
                return null;
            }
        }

        if (Date.class.equals(targetType)) {
            if (value instanceof Date) {
                return value;
            }
            return null;
        }

        if (LocalDate.class.equals(targetType)) {
            if (value instanceof Date) {
                Instant instant = ((Date) value).toInstant();
                return instant.atZone(ZoneId.systemDefault()).toLocalDate();
            }
            try {
                return LocalDate.parse(value.toString());
            } catch (Exception e) {
                return null;
            }
        }

        if (LocalDateTime.class.equals(targetType)) {
            if (value instanceof Date) {
                Instant instant = ((Date) value).toInstant();
                return instant.atZone(ZoneId.systemDefault()).toLocalDateTime();
            }
            try {
                return LocalDateTime.parse(value.toString());
            } catch (Exception e) {
                return null;
            }
        }

        return value;
    }
}
