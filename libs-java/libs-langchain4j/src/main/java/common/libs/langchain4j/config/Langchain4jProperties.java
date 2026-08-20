package common.libs.langchain4j.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "langchain4j")
public class Langchain4jProperties {
    private String baseUrl;
    private String apiKey;
    private String modelName;
    private Double temperature;
    private Integer timeoutSeconds;
    private Integer streamingTimeoutSeconds;
    private Integer maxRetries;
    private Integer maxTokens;
    private String embeddingBaseUrl;
    private String embeddingModelName;
    private Integer embeddingTimeoutSeconds;
    private Integer embeddingMaxRetries;
}
