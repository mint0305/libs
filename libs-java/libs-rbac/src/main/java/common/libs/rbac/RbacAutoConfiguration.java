package common.libs.rbac;

import common.libs.auth.SessionContext;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnBean(PermissionChecker.class)
public class RbacAutoConfiguration implements WebMvcConfigurer {

    private final PermissionChecker checker;
    private final SessionContext sessionContext;

    public RbacAutoConfiguration(PermissionChecker checker, SessionContext sessionContext) {
        this.checker = checker;
        this.sessionContext = sessionContext;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RbacInterceptor(checker, sessionContext));
    }
}
