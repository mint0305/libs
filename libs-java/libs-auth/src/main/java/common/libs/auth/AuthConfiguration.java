package common.libs.auth;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.AnnotationAttributes;
import org.springframework.core.type.AnnotationMetadata;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@EnableConfigurationProperties(AuthProperties.class)
public class AuthConfiguration implements ImportAware {
    private String[] paths = {"/api/v1/**"};
    private String[] excludes = {"/api/v1/auth/login"};

    @Override
    public void setImportMetadata(AnnotationMetadata metadata) {
        AnnotationAttributes attrs = AnnotationAttributes.fromMap(metadata.getAnnotationAttributes(EnableAppAuth.class.getName()));
        if (attrs != null) {
            paths = attrs.getStringArray("pathPatterns");
            excludes = attrs.getStringArray("excludePathPatterns");
        }
    }

    @Bean
    @Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)
    public SessionContext sessionContext() { return new SessionContext(); }

    @Bean
    public AuthTokenService authTokenService(AuthProperties properties) { return new AuthTokenService(properties); }

    @Bean
    public AuthController appAuthController(CredentialAuthenticator authenticator, AuthTokenService tokenService,
                                            SessionContext context, AuthProperties properties) {
        return new AuthController(authenticator, tokenService, context, properties);
    }

    @Bean
    public WebMvcConfigurer appAuthWebMvcConfigurer(AuthTokenService tokenService, SessionContext context) {
        return new WebMvcConfigurer() {
            @Override public void addInterceptors(InterceptorRegistry registry) {
                registry.addInterceptor(new AuthInterceptor(tokenService, context))
                        .addPathPatterns(paths).excludePathPatterns(excludes);
            }
        };
    }
}
