package common.libs.auth;

import common.libs.infra.exception.BusinessException;
import common.libs.infra.exception.CommonErrorCode;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import org.springframework.web.servlet.HandlerInterceptor;

public class AuthInterceptor implements HandlerInterceptor {
  public static final String ACCESS_TOKEN_COOKIE = "ACCESS_TOKEN";

  private final AuthTokenService tokenService;
  private final SessionContext sessionContext;

  public AuthInterceptor(AuthTokenService tokenService, SessionContext sessionContext) {
    this.tokenService = tokenService;
    this.sessionContext = sessionContext;
  }

  @Override
  public boolean preHandle(
      HttpServletRequest request, HttpServletResponse response, Object handler) {
    String token = resolveToken(request);
    if (token == null) {
      throw new BusinessException(
          CommonErrorCode.UNAUTHORIZED, "missing authentication information");
    }
    try {
      SessionData data = tokenService.parse(token);
      if (data.tokenType() != null && !"SESSION".equals(data.tokenType())) {
        throw new IllegalArgumentException("invalid token type");
      }
      sessionContext.setSubject(data.subject());
      sessionContext.setUsername(data.username());
      sessionContext.setAttributes(data.attributes());
      return true;
    } catch (RuntimeException exception) {
      throw new BusinessException(
          CommonErrorCode.UNAUTHORIZED, "authentication information is invalid or expired");
    }
  }

  private String resolveToken(HttpServletRequest request) {
    String authorization = request.getHeader("Authorization");
    if (authorization != null && authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
      String value = authorization.substring(7).trim();
      if (!value.isEmpty()) return value;
    }
    Cookie[] cookies = request.getCookies();
    if (cookies == null) return null;
    return Arrays.stream(cookies)
        .filter(cookie -> ACCESS_TOKEN_COOKIE.equals(cookie.getName()))
        .map(Cookie::getValue)
        .filter(value -> !value.isBlank())
        .findFirst()
        .orElse(null);
  }
}
