package common.libs.oauth2;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@ConfigurationProperties(prefix = "oauth2")
public class OAuth2Properties {
    private String tokenEndpoint;
    private String jwksUri;
    private String clientId;
    private String clientSecret;
    private List<String> scopes = new ArrayList<>();
    private boolean tlsSkipVerify;
    private String jwtPublicKey;
    private String jwtPrivateKey;
}
