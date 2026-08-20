package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.apache.commons.codec.binary.Base64;
import org.apache.commons.codec.digest.DigestUtils;
import org.apache.commons.lang3.StringUtils;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * 编解码工具类。
 * 提供 Base64、MD5、URL 编码等通用编解码能力。
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class CodecUtil {

    // ==================== Base64 ====================

    public static String encodeBase64(String code) {
        if (StringUtils.isBlank(code)) {
            return code;
        }
        return new String(Base64.encodeBase64(code.getBytes(StandardCharsets.UTF_8)));
    }

    public static String decodeBase64(String code) {
        if (StringUtils.isBlank(code)) {
            return code;
        }
        return new String(Base64.decodeBase64(code.getBytes(StandardCharsets.UTF_8)));
    }

    public static byte[] decodeBase64Bytes(String code) {
        if (code == null) {
            return null;
        }
        return Base64.decodeBase64(code.getBytes(StandardCharsets.UTF_8));
    }

    // ==================== MD5 ====================

    public static String encodeMd5Hex(String data) {
        return DigestUtils.md5Hex(data);//NOSONAR
    }

    // ==================== URL ====================

    public static String encodeUrl(String url) {
        try {
            return URLEncoder.encode(url, StandardCharsets.UTF_8.name());
        } catch (UnsupportedEncodingException e) {
            throw new RuntimeException(e);
        }
    }
}
