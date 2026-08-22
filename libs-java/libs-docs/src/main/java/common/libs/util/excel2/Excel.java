package common.libs.util.excel2;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

import java.lang.annotation.Retention;
import java.lang.annotation.Target;

@Target({FIELD})
@Retention(RUNTIME)
public @interface Excel {
  String title();

  int colNum() default -1;

  boolean required() default false;

  String format() default "";
}
