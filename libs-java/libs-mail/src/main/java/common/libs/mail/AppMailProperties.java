package common.libs.mail;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppMailProperties {
  private String username;
  private String password;
  private String host;
  private Integer port;
}
