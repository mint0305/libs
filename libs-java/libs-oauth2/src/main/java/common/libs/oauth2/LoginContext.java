package common.libs.oauth2;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

public class LoginContext {
    private final String email;
    private final Map<String, String> loginParams;
    private final Map<String, Object> sessionAttributes;

    public LoginContext(String email, Map<String, String> loginParams) {
        this.email = email;
        this.loginParams = Collections.unmodifiableMap(loginParams != null ? loginParams : Map.of());
        this.sessionAttributes = new HashMap<>();
    }

    public String getEmail() {
        return email;
    }

    public Map<String, String> getLoginParams() {
        return loginParams;
    }

    public String getLoginParam(String key) {
        return loginParams.get(key);
    }

    public Map<String, Object> getSessionAttributes() {
        return sessionAttributes;
    }

    public void setSessionAttribute(String key, Object value) {
        sessionAttributes.put(key, value);
    }
}
