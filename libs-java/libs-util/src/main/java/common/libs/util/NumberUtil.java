package common.libs.util;

import org.apache.commons.lang3.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.util.Collection;
import java.util.Optional;
import java.util.function.Function;

/**
 * 数字处理工具类
 * 提供各种常用的数字处理方法，包括格式化、转换和计算等
 */
public class NumberUtil {
    public NumberUtil() {
    }

    /**
     * 将字符串转换为BigDecimal（只取开头的数字字符）
     * @param value 输入字符串
     * @return 转换结果，如果无法转换则返回Optional.empty()
     */
    public static Optional<BigDecimal> toBigDecimal(String value) {
        if (StringUtils.isBlank(value)) {
            return Optional.empty();
        }
        // 更简洁的实现方式
        String numericPart = value.replaceAll("^[^0-9.-]+", "").replaceAll("[^0-9.-]+$", "");
        if (StringUtils.isBlank(numericPart)) {
            return Optional.empty();
        }
        try {
            return Optional.of(new BigDecimal(numericPart));
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }

    /**
     * 判断字符串是否为数字
     * @param str 待检查的字符串
     * @return 如果是数字返回true，否则返回false
     */
    public static boolean isNumeric(String str) {
        if (str == null) {
            return false;
        }
        try {
            Double.parseDouble(str);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    /**
     * 判断数字是否为零
     * @param number 待检查的数字
     * @return 如果数字为零返回true，否则返回false
     */
    public static boolean isZero(Number number) {
        return number != null && number.doubleValue() == 0;
    }

    /**
     * 判断数字是否为零或null
     * @param number 待检查的数字
     * @return 如果数字为null或零返回true，否则返回false
     */
    public static boolean isZeroOrNull(Number number) {
        return number == null || number.doubleValue() == 0;
    }

    /**
     * 将数字转换为字符串（null时返回空字符串）
     * @param number 待转换的数字
     * @return 转换后的字符串
     */
    public static String toStrEmpty(Number number) {
        return number != null ? DecimalFormat.getInstance().format(number.doubleValue()) : "";
    }

    /**
     * 将数字转换为字符串（null时返回"null"）
     * @param number 待转换的数字
     * @return 转换后的字符串
     */
    public static String toStr(Number number) {
        if (number == null) {
            return "null";
        }
        return DecimalFormat.getInstance().format(number);
    }

    /**
     * 将数字转换为保留两位小数的字符串
     * @param number 待转换的数字
     * @return 转换后的字符串
     */
    public static String toStr2(Number number) {
        return toStr(number, 2, RoundingMode.HALF_UP);
    }

    /**
     * 将数字转换为指定精度和舍入模式的字符串
     * @param number 待转换的数字
     * @param scale 精度
     * @param roundingMode 舍入模式
     * @return 转换后的字符串
     */
    public static String toStr(Number number, int scale, RoundingMode roundingMode) {
        if (number == null) {
            return "null";
        }
        BigDecimal bigDecimal = BigDecimal.valueOf(number.doubleValue());
        return DecimalFormat.getInstance().format(bigDecimal.setScale(scale, roundingMode));
    }

    /**
     * 计算集合中指定属性的总和，如果集合为空则返回BigDecimal.ZERO
     * @param collection 集合
     * @param func 属性提取函数
     * @param <T> 集合元素类型
     * @return 总和
     */
    public static <T> BigDecimal sumOr0(Collection<T> collection, Function<T, BigDecimal> func) {
        if (collection == null) {
            return BigDecimal.ZERO;
        }
        return collection.stream().map(func).reduce(BigDecimal::add).orElse(BigDecimal.ZERO);
    }

    /**
     * 计算集合中指定属性的总和，如果集合为空则返回默认值
     * @param collection 集合
     * @param func 属性提取函数
     * @param defaultValue 默认值
     * @param <T> 集合元素类型
     * @return 总和
     */
    public static <T> BigDecimal sumOrDefault(Collection<T> collection, Function<T, BigDecimal> func, BigDecimal defaultValue) {
        if (collection == null) {
            return defaultValue;
        }
        return collection.stream().map(func).reduce(BigDecimal::add).orElse(defaultValue);
    }

    /**
     * 计算集合中指定属性的总和，如果集合为空则返回Optional.empty()
     * @param collection 集合
     * @param func 属性提取函数
     * @param <T> 集合元素类型
     * @return 总和的Optional包装
     */
    public static <T> Optional<BigDecimal> sum(Collection<T> collection, Function<T, BigDecimal> func) {
        if (collection == null) {
            return Optional.empty();
        }
        return collection.stream().map(func).reduce(BigDecimal::add);
    }

    /**
     * 计算平均值
     * @param collection 集合
     * @param func 属性提取函数
     * @param <T> 集合元素类型
     * @return 平均值
     */
    public static <T> Optional<Double> average(Collection<T> collection, Function<T, BigDecimal> func) {
        if (collection == null || collection.isEmpty()) {
            return Optional.empty();
        }
        BigDecimal sum = sumOr0(collection, func);
        return Optional.of(sum.divide(BigDecimal.valueOf(collection.size()), 2, RoundingMode.HALF_UP).doubleValue());
    }

    /**
     * 计算百分比
     * @param numerator 分子
     * @param denominator 分母
     * @param scale 精度
     * @return 百分比字符串
     */
    public static String percentage(Number numerator, Number denominator, int scale) {
        if (denominator == null || denominator.doubleValue() == 0) {
            return "0.00%";
        }
        BigDecimal num = BigDecimal.valueOf(numerator.doubleValue());
        BigDecimal den = BigDecimal.valueOf(denominator.doubleValue());
        return num.multiply(BigDecimal.valueOf(100)).divide(den, scale, RoundingMode.HALF_UP).toString() + "%";
    }

    /**
     * 计算百分比（默认精度为2位小数）
     * @param numerator 分子
     * @param denominator 分母
     * @return 百分比字符串
     */
    public static String percentage(Number numerator, Number denominator) {
        return percentage(numerator, denominator, 2);
    }

    /**
     * 判断数字是否为正数
     * @param number 待检查的数字
     * @return 如果为正数返回true，否则返回false
     */
    public static boolean isPositive(Number number) {
        return number != null && number.doubleValue() > 0;
    }

    /**
     * 判断数字是否为负数
     * @param number 待检查的数字
     * @return 如果为负数返回true，否则返回false
     */
    public static boolean isNegative(Number number) {
        return number != null && number.doubleValue() < 0;
    }

    /**
     * 获取数字的绝对值
     * @param number 待处理的数字
     * @return 绝对值
     */
    public static BigDecimal abs(Number number) {
        if (number == null) {
            return BigDecimal.ZERO;
        }
        return new BigDecimal(number.toString()).abs();
    }

}
