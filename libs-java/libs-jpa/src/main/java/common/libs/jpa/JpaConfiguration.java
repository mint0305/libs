package common.libs.jpa;

import jakarta.persistence.EntityManager;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;

@Configuration
@EntityScan
@ComponentScan
public class JpaConfiguration {

    @Bean
    public EntityCommander appEntityManager(EntityManager entityManager) {
        return new EntityCommanderImpl(entityManager);
    }
}
