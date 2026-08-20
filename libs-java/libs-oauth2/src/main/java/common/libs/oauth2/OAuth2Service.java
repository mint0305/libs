package common.libs.oauth2;

import com.nimbusds.jose.JWSObject;
import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jose.jwk.JWK;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jwt.SignedJWT;
import common.libs.util.JwtUtil;
import common.libs.util.HttpClient;
import common.libs.util.JsonUtil;
import org.apache.commons.lang3.StringUtils;

import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.client5.http.ssl.NoopHostnameVerifier;
import org.apache.hc.client5.http.ssl.SSLConnectionSocketFactoryBuilder;
import org.apache.hc.core5.ssl.SSLContexts;

import javax.net.ssl.SSLContext;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

public class OAuth2Service {
    public static final String ACCESS_TOKEN_COOKIE_NAME = "ACCESS_TOKEN";

    private final OAuth2Properties properties;
    private final OAuth2LoginCustomizer customizer;
    private final RSAPublicKey jwtPublicKey;
    private final RSAPrivateKey jwtPrivateKey;

    public OAuth2Service(OAuth2Properties properties) {
        this(properties, null);
    }

    public OAuth2Service(OAuth2Properties properties, OAuth2LoginCustomizer customizer) {
        this.properties = properties;
        this.customizer = customizer;
        this.jwtPublicKey = StringUtils.isNotBlank(properties.getJwtPublicKey())
                ? JwtUtil.publicKey(properties.getJwtPublicKey()) : null;
        this.jwtPrivateKey = StringUtils.isNotBlank(properties.getJwtPrivateKey())
                ? JwtUtil.privateKey(properties.getJwtPrivateKey()) : null;
    }

    public boolean isConfigured() {
        return StringUtils.isNotBlank(properties.getTokenEndpoint())
                && StringUtils.isNotBlank(properties.getJwksUri())
                && StringUtils.isNotBlank(properties.getClientId())
                && StringUtils.isNotBlank(properties.getClientSecret())
                && properties.getScopes() != null
                && !properties.getScopes().isEmpty();
    }

    public String login(String username, String password, Map<String, String> extraParams) {
        if (!isConfigured()) {
            throw new IllegalStateException("oauth2 login is not configured");
        }
        String oauthToken = requestOAuthAccessToken(username, password);
        String email = parseEmailFromOAuthToken(oauthToken);

        Map<String, Object> attrs = new HashMap<>();
        if (customizer != null) {
            LoginContext context = new LoginContext(email, extraParams);
            if (!customizer.onLogin(context)) {
                throw new IllegalArgumentException("login rejected by customizer");
            }
            attrs.putAll(context.getSessionAttributes());
        }

        return JwtUtil.genJws(email, new SessionData(email, attrs), Duration.ofHours(24), jwtPrivateKey);
    }

    public SessionData parseSession(String token) {
        return JwtUtil.parseJws(token, SessionData.class, jwtPublicKey);
    }

    private String requestOAuthAccessToken(String username, String password) {
        Map<String, String> form = new HashMap<>();
        form.put("grant_type", "password");
        form.put("username", username);
        form.put("password", password);
        form.put("client_id", properties.getClientId());
        form.put("client_secret", properties.getClientSecret());
        form.put("scope", String.join(" ", properties.getScopes()));

        try (HttpClient client = createHttpClient(false)) {
            HttpClient.HttpResponse response = client.postWithResponse(
                    properties.getTokenEndpoint(), null, toFormBody(form),
                    "application/x-www-form-urlencoded");
            if (!response.isSuccess()) {
                throw new IllegalArgumentException("invalid credentials");
            }
            OAuthTokenResponse tokenResponse = JsonUtil.fromJson(response.getBody(), OAuthTokenResponse.class);
            if (tokenResponse == null || StringUtils.isBlank(tokenResponse.accessToken())) {
                throw new IllegalArgumentException("oauth2 access token is missing");
            }
            return tokenResponse.accessToken();
        } catch (Exception exception) {
            if (exception instanceof IllegalArgumentException iae) {
                throw iae;
            }
            throw new IllegalArgumentException("invalid credentials", exception);
        }
    }

    String parseEmailFromOAuthToken(String token) {
        try {
            JWSObject jwsObject = JWSObject.parse(token);
            String kid = StringUtils.trimToNull(jwsObject.getHeader().getKeyID());
            RSAKey key = resolveJwksKey(kid);
            SignedJWT signedJWT = SignedJWT.parse(token);
            if (!signedJWT.verify(new RSASSAVerifier(key.toRSAPublicKey()))) {
                throw new IllegalArgumentException("invalid oauth2 token signature");
            }
            String email = signedJWT.getJWTClaimsSet().getStringClaim("email");
            if (StringUtils.isBlank(email)) {
                throw new IllegalArgumentException("oauth2 email claim is missing");
            }
            return email;
        } catch (Exception exception) {
            throw new IllegalArgumentException("invalid oauth2 token", exception);
        }
    }

    private RSAKey resolveJwksKey(String kid) throws ParseException {
        try (HttpClient client = createHttpClient(true)) {
            JWKSet jwkSet = JWKSet.parse(client.get(properties.getJwksUri()));
            JWK jwk = StringUtils.isBlank(kid)
                    ? jwkSet.getKeys().stream().filter(RSAKey.class::isInstance).findFirst().orElse(null)
                    : jwkSet.getKeyByKeyId(kid);
            if (!(jwk instanceof RSAKey rsaKey)) {
                throw new IllegalArgumentException("oauth2 jwks rsa key is missing");
            }
            return rsaKey;
        } catch (ParseException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("failed to load oauth2 jwks", exception);
        }
    }

    private HttpClient createHttpClient(boolean validateStatusCode) {
        if (!properties.isTlsSkipVerify()) {
            return new HttpClient(30, TimeUnit.SECONDS, validateStatusCode);
        }
        try {
            SSLContext sslContext = SSLContexts.custom()
                    .loadTrustMaterial(null, (chain, authType) -> true)
                    .build();
            CloseableHttpClient apacheClient = HttpClients.custom()
                    .setConnectionManager(PoolingHttpClientConnectionManagerBuilder.create()
                            .setSSLSocketFactory(SSLConnectionSocketFactoryBuilder.create()
                                    .setSslContext(sslContext)
                                    .setHostnameVerifier(NoopHostnameVerifier.INSTANCE)
                                    .build())
                            .build())
                    .build();
            return new HttpClient(apacheClient, validateStatusCode);
        } catch (Exception exception) {
            throw new IllegalStateException("failed to create oauth2 http client", exception);
        }
    }

    private static String toFormBody(Map<String, String> values) {
        return values.entrySet().stream()
                .map(entry -> URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8)
                        + "="
                        + URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));
    }

    private record OAuthTokenResponse(
            @com.fasterxml.jackson.annotation.JsonProperty("access_token")
            String accessToken
    ) {
    }
}
