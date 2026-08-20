package common.libs.oauth2;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.Map;

@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {
    private final OAuth2Service authUseCase;
    private final SessionContext sessionContext;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws IOException {
        String token = resolveAccessToken(request);
        if (token == null) {
            writeUnauthorized(response, request.getRequestURI(), "missing authentication information");
            return false;
        }
        try {
            SessionData sessionData = authUseCase.parseSession(token);
            sessionContext.setEmail(sessionData.email());
            sessionContext.setAttributes(sessionData.attrs() != null ? sessionData.attrs() : Map.of());
            return true;
        } catch (RuntimeException exception) {
            writeUnauthorized(response, request.getRequestURI(), "authentication information is invalid or expired");
            return false;
        }
    }

    private static String resolveAccessToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        return Arrays.stream(cookies)
                .filter(cookie -> OAuth2Service.ACCESS_TOKEN_COOKIE_NAME.equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    private static void writeUnauthorized(HttpServletResponse response, String path, String message) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("""
                {"code":"UNAUTHORIZED","message":"%s","path":"%s","timestamp":"%s"}
                """.formatted(message, path, OffsetDateTime.now()));
    }
}
