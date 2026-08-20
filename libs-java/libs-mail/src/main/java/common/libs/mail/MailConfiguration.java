package common.libs.mail;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;

@ComponentScan
public class MailConfiguration {

    @Bean
    @ConfigurationProperties("app.mail")
    public AppMailProperties appMailProperties() {
        return new AppMailProperties();
    }

    @Bean
    public AppMailSender appMailSender(AppMailProperties appMailProperties) {
        return AppMailSender.of(appMailProperties);
    }
}
