package common.libs.util;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.fasterxml.jackson.databind.module.SimpleModule;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.google.common.collect.Lists;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.math.BigDecimal;
import java.text.SimpleDateFormat;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class JsonUtil {

    private static final ObjectMapper OBJECT_MAPPER = newObjectMapper();

    private static final ObjectMapper OBJECT_MAPPER_WITH_NULL_FIELDS;

    static {
        ObjectMapper objectMapper = newObjectMapper();
        objectMapper.setSerializationInclusion(JsonInclude.Include.ALWAYS);
        OBJECT_MAPPER_WITH_NULL_FIELDS = objectMapper;
    }

    public static ObjectMapper newObjectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();

        objectMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        objectMapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);

        objectMapper.setSerializationInclusion(JsonInclude.Include.NON_NULL);
        objectMapper.setDateFormat(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss"));

        JavaTimeModule timeModule = new JavaTimeModule();
        timeModule.addSerializer(LocalDateTime.class, new LocalDateTimeSerializer());
        timeModule.addDeserializer(LocalDateTime.class, new LocalDateTimeDeserializer());

        timeModule.addSerializer(Instant.class, new InstantSerializer());
        timeModule.addDeserializer(Instant.class, new InstantDeserializer());

        SimpleModule simpleModule = new SimpleModule();
        simpleModule.addSerializer(BigDecimal.class, new BigDecimalSerializer());
        simpleModule.addDeserializer(BigDecimal.class, new BigDecimalDeserializer());

        objectMapper.registerModules(timeModule, simpleModule);
        return objectMapper;
    }

    public static ObjectMapper objectMapper() {
        return OBJECT_MAPPER;
    }

    public static ObjectMapper objectMapperWithNull() {
        return OBJECT_MAPPER_WITH_NULL_FIELDS;
    }

    public static <T> T convertWithNull(Object o, Class<T> clazz) {
        if (o == null) {
            return null;
        }
        if (clazz.isAssignableFrom(o.getClass())) {
            return (T) o;
        }
        return objectMapperWithNull().convertValue(o, clazz);
    }

    public static <T> T convert(Object o, Class<T> clazz) {
        if (o == null) {
            return null;
        }
        if (clazz.isAssignableFrom(o.getClass())) {
            return (T) o;
        }
        return objectMapper().convertValue(o, clazz);
    }

    public static <T> List<T> convertList(Collection<?> collection, Class<T> clazz) {
        if (collection == null) {
            return Lists.newArrayList();
        }
        return collection.stream().map(v -> convert(v, clazz)).collect(Collectors.toList());
    }

    /**
     * convert object to json with null fields reserved
     */
    public static String json(Object obj) {
        return toJsonInternal(obj, OBJECT_MAPPER_WITH_NULL_FIELDS);
    }

    private static String toJsonInternal(Object obj, ObjectMapper objectMapper) {
        if (obj == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            log.error("JSON序列化失败", e);
            throw new RuntimeException("JSON序列化失败", e);
        }
    }

    /**
     * convert to json without null fields
     */
    public static String toJson(Object obj) {
        return toJsonInternal(obj, OBJECT_MAPPER);
    }

    public static <T> List<T> fromJSONArray(String json, Class<T> clazz) {
        if (json == null || json.trim().isEmpty()) {
            return Lists.newArrayList();
        }
        try {
            List<T> list = objectMapper().readValue(json, new TypeReference<List<T>>() {
            });
            return convertList(list, clazz);
        } catch (JsonProcessingException e) {
            log.error("fromJSONArray generic execute failed", e);
            throw new RuntimeException("fromJSONArray generic execute failed", e);
        }
    }

    public static <T> T fromJson(String json, TypeReference<T> typeReference) {
        if (json == null || json.trim().isEmpty()) {
            return null;
        }
        try {
            return objectMapper().readValue(json, typeReference);
        } catch (JsonProcessingException e) {
            log.error("fromJson generic execute failed", e);
            throw new RuntimeException("fromJSON generic execute failed", e);
        }
    }

    public static <T> T fromJson(String json, Class<T> clazz) {
        if (json == null || json.trim().isEmpty()) {
            return null;
        }
        try {
            return objectMapper().readValue(json, clazz);
        } catch (JsonProcessingException e) {
            log.error("fromJSON execute failed, \njson: {}, \nclass: {}", json, clazz.getName(), e);
            throw new RuntimeException("JSON解析失败", e);
        }
    }

    public static <T> Optional<T> safeFromJson(String json, Class<T> clazz) {
        try {
            return Optional.ofNullable(fromJson(json, clazz));
        } catch (Exception e) {
            log.warn("JSON解析失败: {}", json, e);
            return Optional.empty();
        }
    }

    public static <T> Optional<T> safeFromJson(String json, TypeReference<T> typeReference) {
        try {
            return Optional.ofNullable(fromJson(json, typeReference));
        } catch (Exception e) {
            log.warn("JSON解析失败: {}", json, e);
            return Optional.empty();
        }
    }

    public static boolean isValidJson(String json) {
        if (json == null || json.trim().isEmpty()) {
            return false;
        }
        try {
            objectMapper().readTree(json);
            return true;
        } catch (JsonProcessingException e) {
            return false;
        }
    }

    // ==================== Jackson 序列化/反序列化内部类 ====================

    static class LocalDateTimeSerializer extends JsonSerializer<LocalDateTime> {
        @Override
        public void serialize(LocalDateTime localDateTime, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
            jsonGenerator.writeString(TimeUtil.format(localDateTime));
        }
    }

    static class LocalDateTimeDeserializer extends JsonDeserializer<LocalDateTime> {
        @Override
        public LocalDateTime deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
            return TimeUtil.parseLocalDatetime(jsonParser.getValueAsString());
        }
    }

    static class InstantDeserializer extends JsonDeserializer<Instant> {
        @Override
        public Instant deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
            try {
                return TimeUtil.parseOffsetDatetime(jsonParser.getText()).toInstant();
            } catch (DateTimeParseException e) {
                return Instant.ofEpochSecond(jsonParser.getValueAsLong());
            }
        }
    }

    static class InstantSerializer extends JsonSerializer<Instant> {
        @Override
        public void serialize(Instant instant, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
            jsonGenerator.writeString(TimeUtil.format(instant.atOffset(ZoneOffset.UTC).toZonedDateTime()));
        }
    }

    static class BigDecimalDeserializer extends JsonDeserializer<BigDecimal> {
        @Override
        public BigDecimal deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
            return new BigDecimal(jsonParser.getValueAsString());
        }
    }

    static class BigDecimalSerializer extends JsonSerializer<BigDecimal> {
        @Override
        public void serialize(BigDecimal bigDecimal, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
            jsonGenerator.writeNumber(bigDecimal);
        }
    }
}
