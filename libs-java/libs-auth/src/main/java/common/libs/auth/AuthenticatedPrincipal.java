package common.libs.auth;

import java.util.Map;

public record AuthenticatedPrincipal(String subject, String username, Map<String, Object> attributes) {
    public AuthenticatedPrincipal {
        attributes = attributes == null ? Map.of() : Map.copyOf(attributes);
    }
}
