package common.libs.jpa.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.sql.Timestamp;
import java.time.Instant;

/**
 * Instant 类型转换器
 * <p>
 * Hibernate 6 natively supports Instant to TIMESTAMP WITH TIME ZONE mapping.
 * Apply this converter manually via @Convert only when custom behavior is needed.
 * <p>
 * 转换逻辑：
 * - 写入：将 Instant（UTC 时间戳）转换为 Timestamp，不进行时区转换
 * - 读取：将 Timestamp 直接转换为 Instant（UTC 时间戳），不进行时区转换
 * <p>
 * 注意：此转换器只影响 Instant 类型字段，不会影响其他时间类型（如 LocalDateTime、ZonedDateTime 等）
 */
@Converter
public class InstantAttributeConverter implements AttributeConverter<Instant, Timestamp> {
    
    @Override
    public Timestamp convertToDatabaseColumn(Instant instant) {
        // 直接转换为 Timestamp，不进行时区转换
        // Instant 本身就是 UTC 时间戳，直接转换即可
        return instant == null ? null : Timestamp.from(instant);
    }
    
    @Override
    public Instant convertToEntityAttribute(Timestamp timestamp) {
        if (timestamp == null) {
            return null;
        }
        // 直接使用 timestamp 的 UTC 值转换为 Instant，不进行时区转换
        // Timestamp.toInstant() 会直接使用内部存储的 UTC 时间戳，不依赖 JVM 时区
        return timestamp.toInstant();
    }
}

