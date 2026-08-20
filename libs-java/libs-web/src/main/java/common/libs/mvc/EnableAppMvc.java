package common.libs.mvc;

import org.springframework.context.annotation.Import;

import java.lang.annotation.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Import(WebMvcConfiguration.class)
public @interface EnableAppMvc {
}
