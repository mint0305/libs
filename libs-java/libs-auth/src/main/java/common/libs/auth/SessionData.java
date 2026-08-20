package common.libs.auth;

import java.util.Map;

public record SessionData(String subject, String username, Map<String, Object> attributes) {
    public SessionData {
        attributes = attributes == null ? Map.of() : Map.copyOf(attributes);
    }
}
