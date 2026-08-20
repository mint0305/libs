package common.libs.auth;

import org.springframework.context.annotation.Import;

import java.lang.annotation.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Import(AuthConfiguration.class)
public @interface EnableAppAuth {
    String[] pathPatterns() default {"/api/v1/**"};
    String[] excludePathPatterns() default {"/api/v1/auth/login"};
}
