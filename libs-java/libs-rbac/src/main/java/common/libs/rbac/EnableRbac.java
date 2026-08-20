package common.libs.rbac;

import org.springframework.context.annotation.Import;

import java.lang.annotation.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Import(RbacAutoConfiguration.class)
public @interface EnableRbac {
}
