package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.context.properties.bind.Bindable;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;

import java.util.function.Consumer;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class AppSpringUtils {

    public static <T> T bind(String key, Class<T> clazz, Environment env) {
        Binder binder = Binder.get(env);
        return binder.bind(key, Bindable.of(clazz)).get();
    }

    public static ConfigurableApplicationContext start(Class<?> clazz) {
        return start(clazz, springApplication -> {
        });
    }

    public static ConfigurableApplicationContext start(Class<?> clazz, Consumer<SpringApplication> consumer) {
        SpringApplication app = new SpringApplication(clazz);
        app.setAllowBeanDefinitionOverriding(false);
        app.setAllowCircularReferences(true);
        app.setBannerMode(Banner.Mode.OFF);
        consumer.accept(app);
        return app.run();
    }
}
