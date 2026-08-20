package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.apache.commons.lang3.StringUtils;

import java.io.UnsupportedEncodingException;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class UrlUtil {

    /**
     * Encodes a URL string using UTF-8 encoding.
     * Typically used for encoding URL query parameter values.
     *
     * @param url the URL string to encode
     * @return the encoded URL string, or empty string if input is null or blank
     */
    public static String encodeUrl(String url) {
        if (StringUtils.isBlank(url)) {
            return "";
        }
        return URLEncoder.encode(url, StandardCharsets.UTF_8);
    }

    /**
     * Decodes a URL-encoded string using UTF-8 encoding.
     * Typically used for decoding URL query parameter values.
     *
     * @param url the URL-encoded string to decode
     * @return the decoded URL string, or empty string if input is null or blank
     */
    public static String decodeUrl(String url) {
        if (StringUtils.isBlank(url)) {
            return "";
        }
        try {
            return URLDecoder.decode(url, StandardCharsets.UTF_8.name());
        } catch (UnsupportedEncodingException e) {
            throw new RuntimeException("UTF-8 encoding is not supported", e);
        }
    }

    /**
     * Validates the URL and removes the path part, keeping only the base URL (scheme, host, port).
     * Throws IllegalArgumentException if the URL is invalid.
     *
     * @param url the URL to process
     * @return the base URL without path part
     * @throws IllegalArgumentException if the URL is invalid or null/blank
     */
    public static String trimPath(String url) {
        if (StringUtils.isBlank(url)) {
            throw new IllegalArgumentException("URL cannot be null or blank");
        }
        String trimmed = url.trim();
        try {
            URI uri = new URI(trimmed);
            // Check if URI has a scheme (e.g., http, https)
            if (uri.getScheme() == null) {
                throw new IllegalArgumentException("URL must have a scheme (e.g., http, https)");
            }
            // Validate the URI by converting to URL
            URL validUrl = uri.toURL();

            // Build base URL without path
            StringBuilder baseUrl = new StringBuilder();
            baseUrl.append(validUrl.getProtocol()).append("://");
            if (validUrl.getUserInfo() != null) {
                baseUrl.append(validUrl.getUserInfo()).append("@");
            }
            baseUrl.append(validUrl.getHost());
            if (validUrl.getPort() != -1) {
                baseUrl.append(":").append(validUrl.getPort());
            }
            return baseUrl.toString();
        } catch (URISyntaxException | MalformedURLException e) {
            throw new IllegalArgumentException("Invalid URL: " + trimmed, e);
        }
    }

    /**
     * Validates if the given string is a valid URL.
     * Returns the normalized URL if valid, empty Optional otherwise.
     *
     * @param url the URL string to validate
     * @return Optional containing the normalized URL if valid, empty Optional otherwise
     */
    public static Optional<String> validate(String url) {
        if (StringUtils.isBlank(url)) {
            return Optional.empty();
        }
        String trimmed = url.trim();
        try {
            URI uri = new URI(trimmed);
            // Check if URI has a scheme (e.g., http, https)
            if (uri.getScheme() == null) {
                return Optional.empty();
            }
            // Validate the URI
            uri.toURL();
            return Optional.of(trimmed);
        } catch (URISyntaxException | MalformedURLException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
