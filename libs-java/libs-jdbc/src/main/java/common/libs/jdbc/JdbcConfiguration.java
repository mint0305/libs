package common.libs.jdbc;

import common.libs.jdbc.dialect.JdbcDialect;
import common.libs.jdbc.dialect.JdbcDialectResolver;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import javax.sql.DataSource;

@Configuration
public class JdbcConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public JdbcDialect jdbcDialect(DataSource dataSource) {
        return JdbcDialectResolver.resolve(dataSource);
    }

    @Bean
    @ConditionalOnMissingBean
    public JdbcQueryManager jdbcQueryManager(NamedParameterJdbcTemplate jdbcTemplate, JdbcDialect dialect) {
        return new JdbcQueryManagerImpl(jdbcTemplate, dialect);
    }
}
