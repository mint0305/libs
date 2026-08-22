package common.libs.mail;

import java.lang.annotation.*;
import org.springframework.context.annotation.Import;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Import({MailConfiguration.class})
public @interface EnableAppMail {}
