package common.libs.starter;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppStartupAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public AppStartupLogger appStartupLogger() {
        return new AppStartupLogger();
    }
}
