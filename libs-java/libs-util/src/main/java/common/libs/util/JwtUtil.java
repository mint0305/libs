package common.libs.util;

import com.google.common.collect.Maps;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.codec.binary.Base64;

import java.security.*;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAmount;
import java.util.Map;

@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class JwtUtil {
    private static final String RSA = "RSA";

    public static <T> T parseJwt(String token, Class<T> clazz) {
        try {
            Map<String, Object> jsonObject = JWSObject.parse(token).getPayload().toJSONObject();
            if (Map.class.equals(clazz)) {
                return (T) jsonObject;
            }
            return JsonUtil.convert(jsonObject, clazz);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static JWTClaimsSet parseJwsClaims(String token, RSAPublicKey publicKey) {
        try {
            SignedJWT parse = SignedJWT.parse(token);
            boolean verified = parse.verify(new RSASSAVerifier(publicKey));
            if (!verified) {
                throw new RuntimeException("invalid jwt signature");
            }
            return parse.getJWTClaimsSet();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static <T> T parseJws(String token, Class<T> clazz, RSAPublicKey publicKey) {
        try {
            SignedJWT parse = SignedJWT.parse(token);
            boolean verified = parse.verify(new RSASSAVerifier(publicKey));
            if (!verified) {
                throw new RuntimeException("invalid jwt signature");
            }
            Map<String, Object> claims = parse.getJWTClaimsSet().getClaims();
            Instant expireDate = TimeUtil.parseInstance((String) claims.get("expireDate"));
            if (Instant.now().isAfter(expireDate)) {
                throw new RuntimeException("token expired");
            }
            claims = Maps.newHashMap(claims);
            return JsonUtil.convert(claims, clazz);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static String genJws(String subject, Object payload, TemporalAmount expire, RSAPrivateKey privateKey) {
        JWTClaimsSet.Builder builder = new JWTClaimsSet.Builder()
                .subject(subject);
        MapUtil.fromJson(payload).forEach(builder::claim);
        builder.claim("expireDate", TimeUtil.format(Instant.now().plus(expire), ZoneOffset.ofHours(8)));
        JWSHeader header = new JWSHeader.Builder(JWSAlgorithm.RS256).build();
        SignedJWT signedJWT = new SignedJWT(header, builder.build());
        try {
            signedJWT.sign(new RSASSASigner(privateKey));
            return signedJWT.serialize();
        } catch (JOSEException e) {
            throw new RuntimeException("jwt 签名失败");
        }
    }

    public static KeyPair generateKeyPair(String alg) {
        KeyPairGenerator keyPairGenerator;
        try {
            keyPairGenerator = KeyPairGenerator.getInstance(alg);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(" failed to generate key pair");
        }
        SecureRandom secureRandom = new SecureRandom();
        keyPairGenerator.initialize(2048, secureRandom);
        return keyPairGenerator.generateKeyPair();
    }

    public static RSAPublicKey publicKey(String key) {
        X509EncodedKeySpec keySpec = new X509EncodedKeySpec(Base64.decodeBase64(key));
        try {
            KeyFactory keyFactory = KeyFactory.getInstance(RSA);
            return (RSAPublicKey) keyFactory.generatePublic(keySpec);
        } catch (InvalidKeySpecException | NoSuchAlgorithmException e) {
            throw new RuntimeException("publicKey 转换失败, " + e.getMessage());
        }
    }

    public static RSAPrivateKey privateKey(String key) {
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(Base64.decodeBase64(key));
        try {
            KeyFactory keyFactory = KeyFactory.getInstance(RSA);
            return (RSAPrivateKey) keyFactory.generatePrivate(keySpec);
        } catch (InvalidKeySpecException | NoSuchAlgorithmException e) {
            throw new RuntimeException("privateKey 转换失败, " + e.getMessage());
        }
    }
}
