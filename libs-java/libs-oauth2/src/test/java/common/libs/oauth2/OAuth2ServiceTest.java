package common.libs.oauth2;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class OAuth2ServiceTest {

    @Test
    void isConfiguredReturnsFalseWhenTokenEndpointMissing() {
        OAuth2Properties props = new OAuth2Properties();
        props.setJwksUri("https://example.com/keys");
        props.setClientId("id");
        props.setClientSecret("secret");
        props.setScopes(List.of("openid"));
        OAuth2Service service = new OAuth2Service(props);
        assertFalse(service.isConfigured());
    }

    @Test
    void isConfiguredReturnsFalseWhenScopesEmpty() {
        OAuth2Properties props = new OAuth2Properties();
        props.setTokenEndpoint("https://example.com/token");
        props.setJwksUri("https://example.com/keys");
        props.setClientId("id");
        props.setClientSecret("secret");
        OAuth2Service service = new OAuth2Service(props);
        assertFalse(service.isConfigured());
    }

    @Test
    void isConfiguredReturnsTrueWhenAllPropertiesSet() {
        OAuth2Service service = new OAuth2Service(fullyConfiguredProperties());
        assertTrue(service.isConfigured());
    }

    @Test
    void loginThrowsWhenNotConfigured() {
        OAuth2Service service = new OAuth2Service(new OAuth2Properties());
        assertThrows(IllegalStateException.class,
                () -> service.login("user", "pass", Map.of()));
    }

    @Test
    void parseEmailFromOAuthTokenWithKid() throws Exception {
        RSAKey rsaKey = createRsaKey("test-key-1");
        HttpServer server = startJwksServer(rsaKey);
        try {
            OAuth2Properties props = new OAuth2Properties();
            props.setJwksUri("http://127.0.0.1:" + server.getAddress().getPort() + "/keys");
            OAuth2Service service = new OAuth2Service(props);

            String token = createSignedToken(rsaKey, "user@example.com", "test-key-1");
            assertEquals("user@example.com", service.parseEmailFromOAuthToken(token));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void parseEmailFromOAuthTokenWithoutKidUsesFirstRsaKey() throws Exception {
        RSAKey rsaKey = createRsaKey(null);
        HttpServer server = startJwksServer(rsaKey);
        try {
            OAuth2Properties props = new OAuth2Properties();
            props.setJwksUri("http://127.0.0.1:" + server.getAddress().getPort() + "/keys");
            OAuth2Service service = new OAuth2Service(props);

            String token = createSignedTokenWithoutKid(rsaKey, "user@example.com");
            assertEquals("user@example.com", service.parseEmailFromOAuthToken(token));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void parseEmailFromOAuthTokenRejectsInvalidSignature() throws Exception {
        RSAKey rsaKey = createRsaKey("key-1");
        RSAKey otherKey = createRsaKey("key-2");
        HttpServer server = startJwksServer(rsaKey);
        try {
            OAuth2Properties props = new OAuth2Properties();
            props.setJwksUri("http://127.0.0.1:" + server.getAddress().getPort() + "/keys");
            OAuth2Service service = new OAuth2Service(props);

            String token = createSignedToken(otherKey, "user@example.com", "key-2");
            assertThrows(IllegalArgumentException.class,
                    () -> service.parseEmailFromOAuthToken(token));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void parseEmailFromOAuthTokenRejectsMissingEmailClaim() throws Exception {
        RSAKey rsaKey = createRsaKey("test-key");
        HttpServer server = startJwksServer(rsaKey);
        try {
            OAuth2Properties props = new OAuth2Properties();
            props.setJwksUri("http://127.0.0.1:" + server.getAddress().getPort() + "/keys");
            OAuth2Service service = new OAuth2Service(props);

            JWTClaimsSet claims = new JWTClaimsSet.Builder()
                    .subject("no-email")
                    .expirationTime(new Date(System.currentTimeMillis() + 60000))
                    .jwtID(UUID.randomUUID().toString())
                    .build();
            SignedJWT jwt = new SignedJWT(
                    new JWSHeader.Builder(JWSAlgorithm.RS256).keyID("test-key").build(), claims);
            jwt.sign(new RSASSASigner(rsaKey));

            assertThrows(IllegalArgumentException.class,
                    () -> service.parseEmailFromOAuthToken(jwt.serialize()));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void loginCustomizerWiringWorks() {
        OAuth2LoginCustomizer rejectAll = new OAuth2LoginCustomizer() {
            @Override
            public boolean onLogin(LoginContext context) {
                return false;
            }
        };
        OAuth2Service service = new OAuth2Service(fullyConfiguredProperties(), rejectAll);
        assertNotNull(service);
    }

    private static OAuth2Properties fullyConfiguredProperties() {
        OAuth2Properties props = new OAuth2Properties();
        props.setTokenEndpoint("https://example.com/token");
        props.setJwksUri("https://example.com/keys");
        props.setClientId("client-id");
        props.setClientSecret("client-secret");
        props.setScopes(List.of("openid", "email"));
        return props;
    }

    private static RSAKey createRsaKey(String keyId) throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        var pair = generator.generateKeyPair();
        RSAKey.Builder builder = new RSAKey.Builder((RSAPublicKey) pair.getPublic())
                .privateKey((RSAPrivateKey) pair.getPrivate());
        if (keyId != null) {
            builder.keyID(keyId);
        }
        return builder.build();
    }

    private static String createSignedToken(RSAKey rsaKey, String email, String kid) throws Exception {
        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .subject(email)
                .claim("email", email)
                .expirationTime(new Date(System.currentTimeMillis() + 60000))
                .jwtID(UUID.randomUUID().toString())
                .build();
        SignedJWT jwt = new SignedJWT(
                new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(kid).build(), claims);
        jwt.sign(new RSASSASigner(rsaKey));
        return jwt.serialize();
    }

    private static String createSignedTokenWithoutKid(RSAKey rsaKey, String email) throws Exception {
        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .subject(email)
                .claim("email", email)
                .expirationTime(new Date(System.currentTimeMillis() + 60000))
                .jwtID(UUID.randomUUID().toString())
                .build();
        SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims);
        jwt.sign(new RSASSASigner(rsaKey));
        return jwt.serialize();
    }

    private static HttpServer startJwksServer(RSAKey rsaKey) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/keys", exchange -> {
            byte[] response = ("{\"keys\":[" + rsaKey.toPublicJWK().toJSONString() + "]}")
                    .getBytes(java.nio.charset.StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        server.start();
        return server;
    }
}
