package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
import java.time.temporal.ChronoUnit;
import java.util.Date;


@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class TimeUtil {

    /**
     * 默认本地日期时间格式化器
     */
    public static final DateTimeFormatter DEFAULT_LOCAL_DATETIME_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * 默认本地日期格式化器
     */
    public static final DateTimeFormatter DEFAULT_LOCAL_DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd");

    /**
     * 默认偏移日期时间格式化器
     */
    public static final DateTimeFormatter DEFAULT_OFFSET_DATETIME_FORMATTER = new DateTimeFormatterBuilder()
            // date/time
            .append(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
            // offset (hh:mm - "+00:00" when it's zero)
            .optionalStart().appendOffset("+HH:MM", "+00:00").optionalEnd()
            // offset (hhmm - "+0000" when it's zero)
            .optionalStart().appendOffset("+HHMM", "+0000").optionalEnd()
            // offset (hh - "Z" when it's zero)
            .optionalStart().appendOffset("+HH", "Z").optionalEnd()
            // create formatter
            .toFormatter();

    /**
     * 东八区偏移量
     */
    public static final ZoneOffset OFFSET8 = ZoneOffset.ofHours(8);
    
    /**
     * 东八区时区ID
     */
    public static final ZoneId ZONE_ID8 = ZoneOffset.ofHours(8).normalized();

    /**
     * 解析本地日期时间字符串
     * @param value 日期时间字符串
     * @return 解析后的LocalDateTime对象，如果输入为null或空则返回null
     */
    public static LocalDateTime parseLocalDatetime(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(value, DEFAULT_LOCAL_DATETIME_FORMATTER);
    }

    /**
     * 解析带时区信息的日期时间字符串
     * @param value 日期时间字符串
     * @return 解析后的ZonedDateTime对象，如果输入为null或空则返回null
     */
    public static ZonedDateTime parseZonedDatetime(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return ZonedDateTime.parse(value, DEFAULT_OFFSET_DATETIME_FORMATTER);
    }

    /**
     * 解析偏移日期时间字符串
     * @param value 日期时间字符串
     * @return 解析后的OffsetDateTime对象，如果输入为null或空则返回null
     */
    public static OffsetDateTime parseOffsetDatetime(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return OffsetDateTime.parse(value, DEFAULT_OFFSET_DATETIME_FORMATTER);
    }

    /**
     * 解析实例时间字符串
     * @param value 日期时间字符串
     * @return 解析后的Instant对象，如果输入为null或空则返回null
     */
    public static Instant parseInstance(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return parseOffsetDatetime(value).toInstant();
    }

    /**
     * 使用指定模式解析本地日期时间字符串
     * @param value 日期时间字符串
     * @param pattern 格式模式
     * @return 解析后的LocalDateTime对象，如果输入为null或空则返回null
     */
    public static LocalDateTime parseLocalDatetime(String value, String pattern) {
        if (value == null || value.trim().isEmpty() || pattern == null || pattern.trim().isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(value, DateTimeFormatter.ofPattern(pattern));
    }

    /**
     * 使用指定模式解析本地时间字符串
     * @param value 时间字符串
     * @param pattern 格式模式
     * @return 解析后的LocalTime对象，如果输入为null或空则返回null
     */
    public static LocalTime parseLocalTime(String value, String pattern) {
        if (value == null || value.trim().isEmpty() || pattern == null || pattern.trim().isEmpty()) {
            return null;
        }
        return LocalTime.parse(value, DateTimeFormatter.ofPattern(pattern));
    }

    /**
     * 解析本地日期字符串
     * @param value 日期字符串
     * @return 解析后的LocalDate对象，如果输入为null或空则返回null
     */
    public static LocalDate parseLocalDate(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return LocalDate.parse(value, DEFAULT_LOCAL_DATE_FORMATTER);
    }

    /**
     * 使用指定模式解析本地日期字符串
     * @param value 日期字符串
     * @param pattern 格式模式
     * @return 解析后的LocalDate对象，如果输入为null或空则返回null
     */
    public static LocalDate parseLocalDate(String value, String pattern) {
        if (value == null || value.trim().isEmpty() || pattern == null || pattern.trim().isEmpty()) {
            return null;
        }
        return LocalDate.parse(value, DateTimeFormatter.ofPattern(pattern));
    }

    /**
     * 将本地日期时间转换为Instant
     * @param dateTime 本地日期时间
     * @param zoneId 时区ID
     * @return 转换后的Instant对象，如果输入为null则返回null
     */
    public static Instant toInstant(LocalDateTime dateTime, ZoneId zoneId) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.atZone(zoneId).toInstant();
    }

    /**
     * 将LocalDateTime转换为Date
     * @param date 本地日期时间
     * @return 转换后的Date对象，如果输入为null则返回null
     */
    public static Date toDate(LocalDateTime date) {
        if (date == null) {
            return null;
        }
        return Date.from(date.atZone(ZoneOffset.systemDefault()).toInstant());
    }

    /**
     * 格式化偏移日期时间
     * @param time 偏移日期时间
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(OffsetDateTime time) {
        if (time == null) {
            return null;
        }
        return format(time, DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    /**
     * 使用指定格式化器格式化偏移日期时间
     * @param time 偏移日期时间
     * @param formatter 格式化器
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(OffsetDateTime time, DateTimeFormatter formatter) {
        if (time == null) {
            return null;
        }
        return time.format(formatter);
    }

    /**
     * 使用指定时区偏移量格式化Instant
     * @param time 瞬间时间
     * @param zoneOffset 时区偏移量
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(Instant time, ZoneOffset zoneOffset) {
        if (time == null || zoneOffset == null) {
            return null;
        }
        return format(time.atOffset(zoneOffset));
    }

    /**
     * 格式化时区日期时间
     * @param time 时区日期时间
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(ZonedDateTime time) {
        if (time == null) {
            return null;
        }
        return format(time.toOffsetDateTime());
    }

    /**
     * 使用指定格式化器格式化时区日期时间
     * @param time 时区日期时间
     * @param formatter 格式化器
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(ZonedDateTime time, DateTimeFormatter formatter) {
        if (time == null) {
            return null;
        }
        return format(time.toOffsetDateTime(), formatter);
    }

    /**
     * 格式化本地日期
     * @param time 本地日期
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(LocalDate time) {
        if (time == null) {
            return null;
        }
        return format(time, DateTimeFormatter.ISO_LOCAL_DATE);
    }

    /**
     * 使用指定格式化器格式化本地日期
     * @param time 本地日期
     * @param pattern 格式化器
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(LocalDate time, DateTimeFormatter pattern) {
        if (time == null) {
            return null;
        }
        return time.format(pattern);
    }

    /**
     * 格式化本地日期时间
     * @param time 本地日期时间
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return format(time, DEFAULT_LOCAL_DATETIME_FORMATTER);
    }

    /**
     * 使用指定模式格式化本地日期时间
     * @param time 本地日期时间
     * @param pattern 格式模式
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(LocalDateTime time, String pattern) {
        if (time == null || pattern == null || pattern.trim().isEmpty()) {
            return null;
        }
        return format(time, DateTimeFormatter.ofPattern(pattern));
    }

    /**
     * 使用指定格式化器格式化本地日期时间
     * @param time 本地日期时间
     * @param pattern 格式化器
     * @return 格式化后的字符串，如果输入为null则返回null
     */
    public static String format(LocalDateTime time, DateTimeFormatter pattern) {
        if (time == null) {
            return null;
        }
        return time.format(pattern);
    }

    /**
     * 获取指定时间的整点前时间（小时整点）
     * @param localDateTime 指定时间
     * @return 整点前时间，如果输入为null则返回null
     */
    public static LocalDateTime sharpHourBefore(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        return localDateTime.toLocalDate().atTime(localDateTime.getHour(), 0);
    }

    /**
     * 获取指定时间的整点后时间（下一小时整点）
     * @param localDateTime 指定时间
     * @return 整点后时间，如果输入为null则返回null
     */
    public static LocalDateTime sharpHourAfter(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        return sharpHourBefore(localDateTime).plusHours(1);
    }

    /**
     * 获取指定时间的最近整点时间（向前或向后取整点）
     * @param localDateTime 指定时间
     * @return 最近整点时间，如果输入为null则返回null
     */
    public static LocalDateTime sharpHour(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        if (localDateTime.getMinute() < 30) {
            return sharpHourBefore(localDateTime);
        }
        return sharpHourAfter(localDateTime);
    }

    /**
     * 获取指定时间的小时整点时间（精确到分钟）
     * @param localDateTime 指定时间
     * @return 小时整点时间，如果输入为null则返回null
     */
    public static LocalDateTime sharpHourExact(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        return localDateTime.withMinute(0).withSecond(0).withNano(0);
    }

    /**
     * 获取指定时间的当天开始时间（00:00:00）
     * @param time 指定时间
     * @return 当天开始时间，如果输入为null则返回null
     */
    public static LocalDateTime startOfDay(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return time.toLocalDate().atTime(0, 0);
    }

    /**
     * 获取指定时间的当天结束时间（第二天00:00:00）
     * @param time 指定时间
     * @return 当天结束时间，如果输入为null则返回null
     */
    public static LocalDateTime endOfDay(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return startOfDay(time).plusDays(1);
    }

    /**
     * 获取指定时间的半小时时间（30分整点）
     * @param localDateTime 指定时间
     * @return 半小时时间，如果输入为null则返回null
     */
    public static LocalDateTime halfHour(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        return localDateTime.toLocalDate().atTime(localDateTime.getHour(), 30, 0);
    }

    /**
     * 将Date转换为LocalDateTime
     * @param dateToConvert Date对象
     * @return 转换后的LocalDateTime对象，如果输入为null则返回null
     */
    public static LocalDateTime toLocalDateTime(Date dateToConvert) {
        if (dateToConvert == null) {
            return null;
        }
        return LocalDateTime.ofInstant(
                dateToConvert.toInstant(), ZoneId.systemDefault());
    }

    /**
     * 获取当前系统时间的LocalDateTime
     * @return 当前时间
     */
    public static LocalDateTime now() {
        return LocalDateTime.now();
    }

    /**
     * 获取当前系统时间的LocalDate
     * @return 当前日期
     */
    public static LocalDate today() {
        return LocalDate.now();
    }

    /**
     * 获取当前系统时间的LocalTime
     * @return 当前时间
     */
    public static LocalTime nowTime() {
        return LocalTime.now();
    }

    /**
     * 获取当前系统时间的Instant
     * @return 当前时间
     */
    public static Instant nowInstant() {
        return Instant.now();
    }

    /**
     * 获取当前系统时间的ZonedDateTime（使用系统默认时区）
     * @return 当前时间
     */
    public static ZonedDateTime nowZonedDateTime() {
        return ZonedDateTime.now();
    }

    /**
     * 获取当前系统时间的OffsetDateTime（使用东八区时区）
     * @return 当前时间
     */
    public static OffsetDateTime nowOffsetDateTime() {
        return OffsetDateTime.now(OFFSET8);
    }

    /**
     * 判断两个时间是否在同一天
     * @param time1 第一个时间
     * @param time2 第二个时间
     * @return 如果在同一天返回true，否则返回false
     */
    public static boolean isSameDay(LocalDateTime time1, LocalDateTime time2) {
        if (time1 == null || time2 == null) {
            return false;
        }
        return time1.toLocalDate().equals(time2.toLocalDate());
    }

    /**
     * 计算两个时间之间的天数差
     * @param start 开始时间
     * @param end 结束时间
     * @return 天数差
     */
    public static long daysBetween(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            return 0;
        }
        return ChronoUnit.DAYS.between(start, end);
    }

    /**
     * 计算两个时间之间的小时差
     * @param start 开始时间
     * @param end 结束时间
     * @return 小时差
     */
    public static long hoursBetween(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            return 0;
        }
        return ChronoUnit.HOURS.between(start, end);
    }

    /**
     * 计算两个时间之间的分钟差
     * @param start 开始时间
     * @param end 结束时间
     * @return 分钟差
     */
    public static long minutesBetween(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            return 0;
        }
        return ChronoUnit.MINUTES.between(start, end);
    }

    /**
     * 计算两个时间之间的秒差
     * @param start 开始时间
     * @param end 结束时间
     * @return 秒差
     */
    public static long secondsBetween(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            return 0;
        }
        return ChronoUnit.SECONDS.between(start, end);
    }

    /**
     * 获取指定时间的月份第一天
     * @param time 指定时间
     * @return 月份第一天
     */
    public static LocalDateTime firstDayOfMonth(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return time.toLocalDate().withDayOfMonth(1).atStartOfDay();
    }

    /**
     * 获取指定时间的月份最后一天
     * @param time 指定时间
     * @return 月份最后一天
     */
    public static LocalDateTime lastDayOfMonth(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return time.toLocalDate().withDayOfMonth(time.toLocalDate().lengthOfMonth()).atStartOfDay();
    }

    /**
     * 获取指定时间的年份第一天
     * @param time 指定时间
     * @return 年份第一天
     */
    public static LocalDateTime firstDayOfYear(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return time.toLocalDate().withDayOfYear(1).atStartOfDay();
    }

    /**
     * 获取指定时间的年份最后一天
     * @param time 指定时间
     * @return 年份最后一天
     */
    public static LocalDateTime lastDayOfYear(LocalDateTime time) {
        if (time == null) {
            return null;
        }
        return time.toLocalDate().withDayOfYear(time.toLocalDate().lengthOfYear()).atStartOfDay();
    }
}
