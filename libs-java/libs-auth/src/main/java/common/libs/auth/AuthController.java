package common.libs.auth;

import common.libs.infra.exception.BusinessException;
import common.libs.infra.exception.CommonErrorCode;
import common.libs.mvc.ApiResponse;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.Map;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
  private final CredentialAuthenticator authenticator;
  private final AuthTokenService tokenService;
  private final SessionContext sessionContext;
  private final AuthProperties properties;

  public AuthController(
      CredentialAuthenticator authenticator,
      AuthTokenService tokenService,
      SessionContext sessionContext,
      AuthProperties properties) {
    this.authenticator = authenticator;
    this.tokenService = tokenService;
    this.sessionContext = sessionContext;
    this.properties = properties;
  }

  @PostMapping("/login")
  public ApiResponse<LoginResponse> login(
      @RequestBody LoginRequest request, HttpServletResponse response) {
    if (request.username() == null
        || request.username().isBlank()
        || request.password() == null
        || request.password().isBlank()) {
      throw new BusinessException(
          CommonErrorCode.INVALID_INPUT, "username and password are required");
    }
    AuthenticatedPrincipal principal =
        authenticator.authenticate(request.username().trim(), request.password());
    String token = tokenService.issue(principal);
    response.addHeader(
        "Set-Cookie", tokenCookie(token, Duration.ofHours(properties.getTokenHours())).toString());
    return ApiResponse.ok(new LoginResponse(token, properties.getTokenHours() * 3600));
  }

  @PostMapping("/logout")
  public ApiResponse<Void> logout(HttpServletResponse response) {
    response.addHeader("Set-Cookie", tokenCookie("", Duration.ZERO).toString());
    return ApiResponse.ok();
  }

  @GetMapping("/me")
  public ApiResponse<MeResponse> me() {
    return ApiResponse.ok(
        new MeResponse(
            true,
            sessionContext.getSubject(),
            sessionContext.getUsername(),
            sessionContext.getAttributes()));
  }

  private ResponseCookie tokenCookie(String token, Duration maxAge) {
    return ResponseCookie.from(AuthInterceptor.ACCESS_TOKEN_COOKIE, token)
        .httpOnly(true)
        .secure(properties.isSecureCookie())
        .sameSite("Lax")
        .path("/")
        .maxAge(maxAge)
        .build();
  }

  public record LoginRequest(String username, String password) {}

  public record LoginResponse(String accessToken, long expiresIn) {}

  public record MeResponse(
      boolean authenticated, String userId, String username, Map<String, Object> attributes) {}
}
