package common.libs.mvc;

import java.lang.annotation.*;
import org.springframework.context.annotation.Import;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Import(WebMvcConfiguration.class)
public @interface EnableAppMvc {}
