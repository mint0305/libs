package common.libs.util;

import com.fasterxml.jackson.core.type.TypeReference;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.apache.hc.client5.http.classic.methods.*;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.CloseableHttpResponse;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.*;
import org.apache.hc.core5.http.io.entity.EntityUtils;
import org.apache.hc.core5.http.io.entity.StringEntity;
import org.apache.hc.core5.util.Timeout;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
public class HttpClient implements AutoCloseable {

    private final CloseableHttpClient httpClient;
    private final RequestConfig requestConfig;
    private final boolean validateStatusCode;

    @Data
    public static class HttpResponse {
        private final int statusCode;
        private final String body;
        private final Map<String, String> headers;

        public boolean isSuccess() {
            return statusCode >= HttpStatus.SC_SUCCESS && statusCode < HttpStatus.SC_REDIRECTION;
        }

        public boolean isClientError() {
            return statusCode >= HttpStatus.SC_BAD_REQUEST && statusCode < HttpStatus.SC_INTERNAL_SERVER_ERROR;
        }

        public boolean isServerError() {
            return statusCode >= HttpStatus.SC_INTERNAL_SERVER_ERROR;
        }
    }

    public HttpClient() {
        this(30, TimeUnit.SECONDS, true);
    }

    public HttpClient(long timeout, TimeUnit timeUnit) {
        this(timeout, timeUnit, true);
    }

    public HttpClient(long timeout, TimeUnit timeUnit, boolean validateStatusCode) {
        this.requestConfig = RequestConfig.custom()
                .setConnectTimeout(Timeout.of(timeout, timeUnit))
                .setResponseTimeout(Timeout.of(timeout, timeUnit))
                .setConnectionRequestTimeout(Timeout.of(timeout, timeUnit))
                .build();
        this.httpClient = HttpClients.custom()
                .setDefaultRequestConfig(requestConfig)
                .build();
        this.validateStatusCode = validateStatusCode;
    }

    public HttpClient(CloseableHttpClient httpClient) {
        this(httpClient, true);
    }

    public HttpClient(CloseableHttpClient httpClient, boolean validateStatusCode) {
        this.httpClient = httpClient;
        this.requestConfig = null;
        this.validateStatusCode = validateStatusCode;
    }

    @Override
    public void close() throws IOException {
        if (httpClient != null) {
            httpClient.close();
        }
    }

    private void setHeaders(ClassicHttpRequest request, Map<String, String> headers) {
        if (headers != null) {
            headers.forEach(request::setHeader);
        }
    }

    private String buildQueryString(Map<String, String> params) {
        if (params == null || params.isEmpty()) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        params.forEach((key, value) -> {
            if (key != null) {
                if (sb.length() > 0) {
                    sb.append("&");
                }
                sb.append(encodeUrl(key)).append("=");
                if (value != null) {
                    sb.append(encodeUrl(value));
                }
            }
        });
        return sb.toString();
    }

    private String encodeUrl(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    /**
     * Builds a properly encoded URI from a URL string.
     * URI constructor automatically handles path encoding, keeping scheme, host, and port unencoded.
     *
     * @param urlString the URL string to process
     * @return a properly encoded URI
     * @throws URISyntaxException if the URL cannot be parsed
     */
    private URI buildUri(String urlString) throws URISyntaxException {
        try {
            java.net.URL url = new java.net.URL(urlString);
            // URI constructor automatically encodes the path part
            return new URI(url.getProtocol(), url.getUserInfo(), url.getHost(),
                    url.getPort(), url.getPath(), url.getQuery(), url.getRef());
        } catch (java.net.MalformedURLException e) {
            // Fallback: try direct URI parsing
            return new URI(urlString);
        }
    }

    private String buildFormData(Map<String, String> formData) {
        return buildQueryString(formData);
    }

    private ContentType createContentType(String contentType) {
        if (contentType == null || contentType.isEmpty()) {
            return ContentType.APPLICATION_JSON;
        }
        return ContentType.parse(contentType);
    }

    private HttpResponse executeRequest(ClassicHttpRequest request) {
        try (CloseableHttpResponse response = httpClient.execute(request)) {
            int statusCode = response.getCode();
            HttpEntity entity = response.getEntity();
            String body = null;
            if (entity != null) {
                try {
                    body = EntityUtils.toString(entity, StandardCharsets.UTF_8);
                } catch (IOException | ParseException e) {
                    log.warn("解析响应实体失败", e);
                    body = null;
                }
            }

            Map<String, String> responseHeaders = new HashMap<>();
            for (Header header : response.getHeaders()) {
                responseHeaders.putIfAbsent(header.getName(), header.getValue());
            }
            HttpResponse httpResponse = new HttpResponse(statusCode, body, responseHeaders);

            if (validateStatusCode && !httpResponse.isSuccess()) {
                log.error("HTTP请求失败: {} {}, 状态码: {}, 响应: {}",
                    request.getMethod(), request.getRequestUri(), statusCode, body);
                throw new HttpException("HTTP请求失败，状态码: " + statusCode, statusCode, body);
            }

            return httpResponse;
        } catch (HttpException e) {
            throw e;
        } catch (IOException e) {
            log.error("HTTP请求执行失败: {} {}", request.getMethod(), request.getRequestUri(), e);
            throw new RuntimeException("HTTP请求执行失败: " + request.getRequestUri(), e);
        }
    }

    private String executeRequestForString(ClassicHttpRequest request) {
        HttpResponse response = executeRequest(request);
        return response.getBody();
    }


    public String get(String url) {
        return get(url, null, null);
    }

    public String get(String url, Map<String, String> headers) {
        return get(url, headers, null);
    }

    public String get(String url, Map<String, String> headers, Map<String, String> params) {
        try {
            String urlWithParams = url;
            String queryString = buildQueryString(params);
            if (!queryString.isEmpty()) {
                urlWithParams = url + (url.contains("?") ? "&" : "?") + queryString;
            }

            // Use buildUri to properly encode only the path part
            URI uri = buildUri(urlWithParams);
            HttpGet httpGet = new HttpGet(uri);
            setHeaders(httpGet, headers);
            return executeRequestForString(httpGet);
        } catch (URISyntaxException e) {
            log.error("URL格式错误: {}", url, e);
            throw new RuntimeException("URL格式错误: " + url, e);
        } catch (Exception e) {
            log.error("GET请求失败: {}", url, e);
            throw new RuntimeException("GET请求失败: " + url, e);
        }
    }

    public HttpResponse getWithResponse(String url) {
        return getWithResponse(url, null, null);
    }

    public HttpResponse getWithResponse(String url, Map<String, String> headers, Map<String, String> params) {
        try {
            String urlWithParams = url;
            String queryString = buildQueryString(params);
            if (!queryString.isEmpty()) {
                urlWithParams = url + (url.contains("?") ? "&" : "?") + queryString;
            }

            // Use buildUri to properly encode only the path part
            URI uri = buildUri(urlWithParams);
            HttpGet httpGet = new HttpGet(uri);
            setHeaders(httpGet, headers);
            return executeRequest(httpGet);
        } catch (URISyntaxException e) {
            log.error("URL格式错误: {}", url, e);
            throw new RuntimeException("URL格式错误: " + url, e);
        } catch (Exception e) {
            log.error("GET请求失败: {}", url, e);
            throw new RuntimeException("GET请求失败: " + url, e);
        }
    }

    public <T> T getForJson(String url, Class<T> clazz) {
        return getForJson(url, null, null, clazz);
    }

    public <T> T getForJson(String url, Map<String, String> headers, Class<T> clazz) {
        return getForJson(url, headers, null, clazz);
    }

    public <T> T getForJson(String url, Map<String, String> headers, Map<String, String> params, Class<T> clazz) {
        String response = get(url, headers, params);
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, clazz);
    }

    public <T> T getForJson(String url, TypeReference<T> typeReference) {
        return getForJson(url, null, null, typeReference);
    }

    public <T> T getForJson(String url, Map<String, String> headers, TypeReference<T> typeReference) {
        return getForJson(url, headers, null, typeReference);
    }

    public <T> T getForJson(String url, Map<String, String> headers, Map<String, String> params, TypeReference<T> typeReference) {
        String response = get(url, headers, params);
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, typeReference);
    }

    public String post(String url, String body) {
        return post(url, null, body, "application/json");
    }

    public String post(String url, Map<String, String> headers, String body) {
        return post(url, headers, body, "application/json");
    }

    public String post(String url, Map<String, String> headers, String body, String contentType) {
        try {
            HttpPost httpPost = new HttpPost(url);
            setHeaders(httpPost, headers);
            if (body != null) {
                ContentType ct = createContentType(contentType);
                StringEntity entity = new StringEntity(body, ct);
                httpPost.setEntity(entity);
            }
            return executeRequestForString(httpPost);
        } catch (Exception e) {
            log.error("POST请求失败: {}", url, e);
            throw new RuntimeException("POST请求失败: " + url, e);
        }
    }

    public HttpResponse postWithResponse(String url, String body) {
        return postWithResponse(url, null, body, "application/json");
    }

    public HttpResponse postWithResponse(String url, Map<String, String> headers, String body, String contentType) {
        try {
            HttpPost httpPost = new HttpPost(url);
            setHeaders(httpPost, headers);
            if (body != null) {
                ContentType ct = createContentType(contentType);
                StringEntity entity = new StringEntity(body, ct);
                httpPost.setEntity(entity);
            }
            return executeRequest(httpPost);
        } catch (Exception e) {
            log.error("POST请求失败: {}", url, e);
            throw new RuntimeException("POST请求失败: " + url, e);
        }
    }

    public <T> T postJsonForJson(String url, Object data, Class<T> clazz) {
        return postJsonForJson(url, null, data, clazz);
    }

    public <T> T postJsonForJson(String url, Map<String, String> headers, Object data, Class<T> clazz) {
        String jsonBody = JsonUtil.toJson(data);
        String response = post(url, headers, jsonBody, "application/json");
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, clazz);
    }

    public <T> T postJsonForJson(String url, Object data, TypeReference<T> typeReference) {
        return postJsonForJson(url, null, data, typeReference);
    }

    public <T> T postJsonForJson(String url, Map<String, String> headers, Object data, TypeReference<T> typeReference) {
        String jsonBody = JsonUtil.toJson(data);
        String response = post(url, headers, jsonBody, "application/json");
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, typeReference);
    }

    public String put(String url, String body) {
        return put(url, null, body, "application/json");
    }

    public String put(String url, Map<String, String> headers, String body) {
        return put(url, headers, body, "application/json");
    }

    public String put(String url, Map<String, String> headers, String body, String contentType) {
        try {
            HttpPut httpPut = new HttpPut(url);
            setHeaders(httpPut, headers);
            if (body != null) {
                ContentType ct = createContentType(contentType);
                StringEntity entity = new StringEntity(body, ct);
                httpPut.setEntity(entity);
            }
            return executeRequestForString(httpPut);
        } catch (Exception e) {
            log.error("PUT请求失败: {}", url, e);
            throw new RuntimeException("PUT请求失败: " + url, e);
        }
    }

    public <T> T putJsonForJson(String url, Object data, Class<T> clazz) {
        return putJsonForJson(url, null, data, clazz);
    }

    public <T> T putJsonForJson(String url, Map<String, String> headers, Object data, Class<T> clazz) {
        String jsonBody = JsonUtil.toJson(data);
        String response = put(url, headers, jsonBody, "application/json");
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, clazz);
    }

    public String patch(String url, String body) {
        return patch(url, null, body, "application/json");
    }

    public String patch(String url, Map<String, String> headers, String body) {
        return patch(url, headers, body, "application/json");
    }

    public String patch(String url, Map<String, String> headers, String body, String contentType) {
        try {
            HttpPatch httpPatch = new HttpPatch(url);
            setHeaders(httpPatch, headers);
            if (body != null) {
                ContentType ct = createContentType(contentType);
                StringEntity entity = new StringEntity(body, ct);
                httpPatch.setEntity(entity);
            }
            return executeRequestForString(httpPatch);
        } catch (Exception e) {
            log.error("PATCH请求失败: {}", url, e);
            throw new RuntimeException("PATCH请求失败: " + url, e);
        }
    }

    public <T> T patchJsonForJson(String url, Object data, Class<T> clazz) {
        return patchJsonForJson(url, null, data, clazz);
    }

    public <T> T patchJsonForJson(String url, Map<String, String> headers, Object data, Class<T> clazz) {
        String jsonBody = JsonUtil.toJson(data);
        String response = patch(url, headers, jsonBody, "application/json");
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, clazz);
    }

    public String delete(String url) {
        return delete(url, null);
    }

    public String delete(String url, Map<String, String> headers) {
        try {
            HttpDelete httpDelete = new HttpDelete(url);
            setHeaders(httpDelete, headers);
            return executeRequestForString(httpDelete);
        } catch (Exception e) {
            log.error("DELETE请求失败: {}", url, e);
            throw new RuntimeException("DELETE请求失败: " + url, e);
        }
    }

    public HttpResponse deleteWithResponse(String url, Map<String, String> headers) {
        try {
            HttpDelete httpDelete = new HttpDelete(url);
            setHeaders(httpDelete, headers);
            return executeRequest(httpDelete);
        } catch (Exception e) {
            log.error("DELETE请求失败: {}", url, e);
            throw new RuntimeException("DELETE请求失败: " + url, e);
        }
    }

    public <T> T deleteForJson(String url, Class<T> clazz) {
        return deleteForJson(url, null, clazz);
    }

    public <T> T deleteForJson(String url, Map<String, String> headers, Class<T> clazz) {
        String response = delete(url, headers);
        if (response == null || response.trim().isEmpty()) {
            return null;
        }
        return JsonUtil.fromJson(response, clazz);
    }

    public String postForm(String url, Map<String, String> formData) {
        return postForm(url, null, formData);
    }

    public String postForm(String url, Map<String, String> headers, Map<String, String> formData) {
        String formBody = buildFormData(formData);
        return post(url, headers, formBody, "application/x-www-form-urlencoded");
    }

    public static class HttpException extends RuntimeException {
        private final int statusCode;
        private final String responseBody;

        public HttpException(String message, int statusCode, String responseBody) {
            super(message);
            this.statusCode = statusCode;
            this.responseBody = responseBody;
        }

        public int getStatusCode() {
            return statusCode;
        }

        public String getResponseBody() {
            return responseBody;
        }
    }
}
