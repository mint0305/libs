package common.libs.oauth2;

import java.util.Map;

public record SessionData(
        String email,
        Map<String, Object> attrs
) {
}
