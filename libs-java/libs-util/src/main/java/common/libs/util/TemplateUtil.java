package common.libs.util;

import org.apache.commons.collections4.MapUtils;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.StringTemplateResolver;

import java.util.Map;

public class TemplateUtil {

    private static final TemplateEngine templateEngine;

    static {
        templateEngine = new TemplateEngine();
        StringTemplateResolver templateResolver = new StringTemplateResolver();
        templateResolver.setTemplateMode(TemplateMode.HTML);
        templateResolver.setOrder(1);
        templateEngine.setTemplateResolver(templateResolver);
    }

    public static String resolve(String template, Map<String, Object> params) {
        if (MapUtils.isEmpty(params)) {
            return template;
        }
        Context context = new Context();

        for (Map.Entry<String, Object> entry : params.entrySet()) {
            context.setVariable(entry.getKey(), entry.getValue());
        }
        return templateEngine.process(template, context);
    }
}
