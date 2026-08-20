package common.libs.util.excel2.codec;

public interface ValueCodec {
    String encode(Object value);

    Object decode(Object value, Class<?> targetType);
}
