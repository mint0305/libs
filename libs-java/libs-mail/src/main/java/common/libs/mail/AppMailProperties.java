package common.libs.mail;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
public class AppMailProperties {
    private String username;
    private String password;
    private String host;
    private Integer port;
}
