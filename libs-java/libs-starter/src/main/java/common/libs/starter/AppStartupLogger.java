package common.libs.starter;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.boot.web.server.WebServer;
import org.springframework.context.ApplicationListener;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;

import java.net.InetAddress;
import java.net.UnknownHostException;

@Slf4j
public class AppStartupLogger implements ApplicationListener<ApplicationReadyEvent> {

    @Override
    public void onApplicationEvent(ApplicationReadyEvent event) {
        ConfigurableApplicationContext ctx = event.getApplicationContext();
        Environment env = ctx.getEnvironment();

        if (ctx instanceof WebServerApplicationContext webCtx) {
            WebServer server = webCtx.getWebServer();
            logWebStartup(env, server.getPort());
        } else {
            logNonWebStartup(env);
        }
    }

    private void logWebStartup(Environment env, int port) {
        String protocol = env.getProperty("server.ssl.key-store") != null ? "https" : "http";
        String contextPath = env.getProperty("server.servlet.context-path");
        if (StringUtils.isBlank(contextPath)) {
            contextPath = "/";
        }
        String hostAddress = resolveHostAddress();

        log.info(
                """
                        \r----------------------------------------------------------
                        \tApplication '{}' is running! Access URLs:
                        \tLocal: \t\t{}://localhost:{}{}
                        \tExternal: \t{}://{}:{}{}
                        \tProfile(s): \t{}
                        ----------------------------------------------------------
                        """,
                env.getProperty("spring.application.name"),
                protocol, port, contextPath,
                protocol, hostAddress, port, contextPath,
                String.join(", ", env.getActiveProfiles())
        );
    }

    private void logNonWebStartup(Environment env) {
        log.info(
                """
                        \r----------------------------------------------------------
                        \tApplication '{}' is running!
                        \tProfile(s): \t{}
                        ----------------------------------------------------------
                        """,
                env.getProperty("spring.application.name"),
                String.join(", ", env.getActiveProfiles())
        );
    }

    private static String resolveHostAddress() {
        try {
            return InetAddress.getLocalHost().getHostAddress();
        } catch (UnknownHostException e) {
            log.warn("The host name could not be determined, using `localhost` as fallback");
            return "localhost";
        }
    }
}
