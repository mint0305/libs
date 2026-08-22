package common.libs.rbac;

import java.lang.annotation.*;
import org.springframework.context.annotation.Import;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Import(RbacAutoConfiguration.class)
public @interface EnableRbac {}
