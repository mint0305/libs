package common.libs.auth;

import java.util.HashMap;
import java.util.Map;

public class SessionContext {
  private String subject;
  private String username;
  private Map<String, Object> attributes = new HashMap<>();

  public String getSubject() {
    return subject;
  }

  public void setSubject(String subject) {
    this.subject = subject;
  }

  public String getUsername() {
    return username;
  }

  public void setUsername(String username) {
    this.username = username;
  }

  public Map<String, Object> getAttributes() {
    return attributes;
  }

  public void setAttributes(Map<String, Object> attributes) {
    this.attributes = attributes == null ? new HashMap<>() : new HashMap<>(attributes);
  }

  public Object getAttribute(String key) {
    return attributes.get(key);
  }

  public <T> T getAttribute(String key, Class<T> type) {
    Object value = attributes.get(key);
    return value == null ? null : type.cast(value);
  }

  /** Compatibility alias for applications that previously used email as the principal. */
  @Deprecated(forRemoval = false)
  public String getEmail() {
    return subject;
  }
}
