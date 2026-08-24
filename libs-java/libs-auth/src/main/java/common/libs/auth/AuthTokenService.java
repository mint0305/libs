package common.libs.auth;

import common.libs.util.JwtUtil;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Duration;

public class AuthTokenService {
  private final AuthProperties properties;
  private final RSAPublicKey publicKey;
  private final RSAPrivateKey privateKey;

  public AuthTokenService(AuthProperties properties) {
    this.properties = properties;
    this.publicKey = JwtUtil.publicKey(properties.getPublicKey());
    this.privateKey = JwtUtil.privateKey(properties.getPrivateKey());
  }

  public String issue(AuthenticatedPrincipal principal) {
    return issue(principal, Duration.ofHours(properties.getTokenHours()), "SESSION");
  }

  public String issue(AuthenticatedPrincipal principal, Duration duration, String tokenType) {
    SessionData data =
        new SessionData(principal.subject(), principal.username(), principal.attributes(), tokenType);
    return JwtUtil.genJws(principal.subject(), data, duration, privateKey);
  }

  public SessionData parse(String token) {
    return JwtUtil.parseJws(token, SessionData.class, publicKey);
  }
}
