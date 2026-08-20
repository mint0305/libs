package common.libs.mail;

import com.google.common.collect.Maps;
import common.libs.util.AppSpringUtils;
import io.micrometer.common.util.StringUtils;
import jakarta.mail.internet.MimeMessage;
import lombok.Getter;
import org.apache.commons.collections4.CollectionUtils;
import org.apache.commons.compress.utils.Lists;
import org.springframework.core.env.Environment;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.function.Function;
import java.util.stream.Stream;

public class AppMailSender {

    private final JavaMailSenderImpl mailSender;

    private final List<Interceptor> interceptor;

    AppMailSender(JavaMailSenderImpl mailSender, List<Interceptor> interceptors) {
        this.mailSender = mailSender;
        this.interceptor = interceptors;
    }

    public static AppMailSender of(String prefix, Environment environment) {
        AppMailProperties bind = AppSpringUtils.bind(prefix, AppMailProperties.class, environment);
        return new AppMailSender(newSenderImpl(bind), Lists.newArrayList());
    }

    public static AppMailSender of(AppMailProperties appMailProperties) {
        return new AppMailSender(newSenderImpl(appMailProperties), Lists.newArrayList());
    }

    public AppMailSender applyInterceptor(Interceptor interceptor) {
        this.interceptor.add(interceptor);
        return this;
    }

    public AppMailSender applyInterceptors(List<Interceptor> interceptor) {
        this.interceptor.addAll(interceptor);
        return this;
    }

    public void sendText(List<String> to, List<String> cc, String subject, String content) {
        send(v -> v.to(to).cc(cc).subject(subject).content(content));
    }

    public void sendHtml(List<String> to, List<String> cc, String subject, String content) {
        send(v -> v.to(to).cc(cc).subject(subject).htmlContent(content));
    }

    public void sendHtml(List<String> to, List<String> cc, List<String> bcc, String subject, String content) {
        send(v -> v.to(to).cc(cc).bcc(bcc).subject(subject).htmlContent(content));
    }

    public void sendHtml(List<String> to, List<String> cc, String subject, String content, String code) {
        send(v -> v.to(to).cc(cc).subject(subject).htmlContent(content).code(code));
    }

    public void send(Function<MailConfig, MailConfig> func) {
        MailConfig mailConfig = func.apply(new MailConfig());
        this.interceptor.forEach(v -> v.intercept(mailConfig));
        List<String> to = mailConfig.to.stream().distinct().toList();
        List<String> cc = mailConfig.cc.stream().distinct().toList();
        List<String> bcc = mailConfig.bcc.stream().distinct().toList();
        if (CollectionUtils.isEmpty(to)) {
            throw new RuntimeException("email to no one!");
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper simpleMailMessage = new MimeMessageHelper(mimeMessage);

            if (CollectionUtils.isNotEmpty(cc)) {
                simpleMailMessage.setCc(cc.toArray(new String[0]));
            }

            if (CollectionUtils.isNotEmpty(bcc)) {
                simpleMailMessage.setBcc(bcc.toArray(new String[0]));
            }

            if (mailConfig.important) {
                mimeMessage.setHeader("X-Priority", "1");
                mimeMessage.setHeader("Importance", "High");
            }

            simpleMailMessage.setTo(to.toArray(new String[0]));
            String username = mailSender.getUsername();
            if (StringUtils.isNotBlank(username)) {
                simpleMailMessage.setFrom(username);
            }
            simpleMailMessage.setText(mailConfig.content, mailConfig.htmlContent);
            simpleMailMessage.setSubject(mailConfig.subject);
            mailSender.send(simpleMailMessage.getMimeMessage());
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    static JavaMailSenderImpl newSenderImpl(AppMailProperties appMailProperties) {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setUsername(appMailProperties.getUsername());
        mailSender.setPassword(appMailProperties.getPassword());
        mailSender.setPort(appMailProperties.getPort());
        mailSender.setHost(appMailProperties.getHost());

        mailSender.setProtocol("smtp");
        mailSender.setDefaultEncoding("utf-8");

        Map<String, String> properties = Maps.newHashMap();
        properties.putIfAbsent("mail.smtp.ssl.trust", appMailProperties.getHost());
        properties.putIfAbsent("mail.smtp.ssl.checkserveridentity", "false");
        properties.putIfAbsent("mail.smtp.auth", "true");
        properties.putIfAbsent("mail.smtp.starttls.enable", "true");
        properties.putIfAbsent("mail.smtp.starttls.required", "true");
        properties.putIfAbsent("mail.debug", "false");
        Properties properties1 = new Properties();
        properties1.putAll(properties);
        mailSender.setJavaMailProperties(properties1);
        return mailSender;
    }

    @Getter
    public static class MailConfig {
        private List<String> to = Lists.newArrayList();
        private List<String> bcc = Lists.newArrayList();
        private List<String> cc = Lists.newArrayList();
        private String id;
        private Boolean important = false;
        private String content;
        private Boolean htmlContent = false;
        private String subject;

        public MailConfig code(String id) {
            this.id = id;
            return this;
        }

        public MailConfig cc(String... cc) {
            this.cc = Stream.of(cc).filter(StringUtils::isNotBlank).distinct().toList();
            return this;
        }

        public MailConfig cc(Collection<String> cc) {
            return cc(cc.toArray(new String[0]));
        }

        public MailConfig bcc(Collection<String> bcc) {
            return bcc(bcc.toArray(new String[0]));
        }

        public MailConfig bcc(String... bcc) {
            this.bcc = Stream.of(bcc).filter(StringUtils::isNotBlank).distinct().toList();
            return this;
        }

        public MailConfig to(String... to) {
            this.to = Stream.of(to).filter(StringUtils::isNotBlank).distinct().toList();
            return this;
        }

        public MailConfig to(Collection<String> to) {
            return to(to.toArray(new String[0]));
        }

        public MailConfig content(String content) {
            this.content = content;
            return this;
        }

        public MailConfig important(boolean important) {
            this.important = important;
            return this;
        }

        public MailConfig important() {
            this.important = true;
            return this;
        }

        public MailConfig htmlContent(String content) {
            this.content = content;
            this.htmlContent = true;
            return this;
        }

        public MailConfig subject(String subject) {
            this.subject = subject;
            return this;
        }
    }

    public interface Interceptor {
        void intercept(MailConfig mailConfig);
    }
}
