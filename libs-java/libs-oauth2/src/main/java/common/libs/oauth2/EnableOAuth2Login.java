package common.libs.oauth2;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.context.annotation.Import;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Import(OAuth2AutoConfiguration.class)
public @interface EnableOAuth2Login {
  String[] pathPatterns() default {"/api/**"};

  String[] excludePathPatterns() default {"/api/auth/login", "/api/auth/me", "/api/auth/logout"};
}
