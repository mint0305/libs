package common.libs.oauth2;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.StringUtils;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final OAuth2Service authUseCase;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody Map<String, String> body, HttpServletResponse response) {
        String username = StringUtils.trimToEmpty(body.get("username"));
        String password = StringUtils.trimToEmpty(body.get("password"));
        if (username.isBlank() || password.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username and password are required");
        }

        Map<String, String> extraParams = new HashMap<>(body);
        extraParams.remove("username");
        extraParams.remove("password");

        try {
            String token = authUseCase.login(username, password, extraParams);
            Cookie cookie = new Cookie(OAuth2Service.ACCESS_TOKEN_COOKIE_NAME, token);
            cookie.setPath("/");
            cookie.setHttpOnly(true);
            cookie.setMaxAge(24 * 3600);
            response.addCookie(cookie);
            return new LoginResponse(true, "Login successful");
        } catch (IllegalStateException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, exception.getMessage(), exception);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials", exception);
        }
    }

    @PostMapping("/logout")
    public LoginResponse logout(HttpServletResponse response) {
        Cookie cookie = new Cookie(OAuth2Service.ACCESS_TOKEN_COOKIE_NAME, "");
        cookie.setPath("/");
        cookie.setHttpOnly(true);
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        return new LoginResponse(true, "Logout successful");
    }

    @GetMapping("/me")
    public MeResponse me(@CookieValue(name = OAuth2Service.ACCESS_TOKEN_COOKIE_NAME, required = false) String token) {
        if (StringUtils.isBlank(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "missing authentication information");
        }
        try {
            SessionData data = authUseCase.parseSession(token);
            return new MeResponse(true, data.email(), data.attrs() != null ? data.attrs() : Map.of());
        } catch (RuntimeException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "authentication information is invalid or expired", exception);
        }
    }

    public record LoginResponse(boolean success, String message) {
    }

    public record MeResponse(boolean authenticated, String email, Map<String, Object> attributes) {
    }
}
