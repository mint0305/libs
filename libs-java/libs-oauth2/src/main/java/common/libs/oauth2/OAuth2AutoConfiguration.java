package common.libs.oauth2;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.ImportAware;
import org.springframework.context.annotation.Scope;
import org.springframework.context.annotation.ScopedProxyMode;
import org.springframework.core.annotation.AnnotationAttributes;
import org.springframework.core.type.AnnotationMetadata;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@EnableConfigurationProperties(OAuth2Properties.class)
public class OAuth2AutoConfiguration implements ImportAware {

    private String[] pathPatterns = {"/api/**"};
    private String[] excludePathPatterns = {"/api/auth/login", "/api/auth/me", "/api/auth/logout"};

    @Override
    public void setImportMetadata(AnnotationMetadata importMetadata) {
        var attrs = importMetadata.getAnnotationAttributes(EnableOAuth2Login.class.getName());
        if (attrs != null) {
            AnnotationAttributes attributes = AnnotationAttributes.fromMap(attrs);
            this.pathPatterns = attributes.getStringArray("pathPatterns");
            this.excludePathPatterns = attributes.getStringArray("excludePathPatterns");
        }
    }

    @Bean
    public OAuth2Service oauth2Service(OAuth2Properties properties,
                                       @Autowired(required = false) OAuth2LoginCustomizer customizer) {
        return new OAuth2Service(properties, customizer);
    }

    @Bean
    @Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)
    public SessionContext sessionContext() {
        return new SessionContext();
    }

    @Bean
    public AuthInterceptor oauth2AuthInterceptor(OAuth2Service oauth2Service, SessionContext sessionContext) {
        return new AuthInterceptor(oauth2Service, sessionContext);
    }

    @Bean
    public AuthController oauth2AuthController(OAuth2Service oauth2Service) {
        return new AuthController(oauth2Service);
    }

    @Bean
    public WebMvcConfigurer oauth2WebMvcConfigurer(AuthInterceptor authInterceptor) {
        return new WebMvcConfigurer() {
            @Override
            public void addInterceptors(InterceptorRegistry registry) {
                registry.addInterceptor(authInterceptor)
                        .addPathPatterns(pathPatterns)
                        .excludePathPatterns(excludePathPatterns);
            }
        };
    }
}
