package common.libs.rbac;

import common.libs.infra.exception.BusinessException;
import common.libs.infra.exception.CommonErrorCode;
import common.libs.auth.SessionContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Spring MVC interceptor that checks @RequirePermission annotations.
 */
public class RbacInterceptor implements HandlerInterceptor {

    private final PermissionChecker checker;
    private final SessionContext sessionContext;

    public RbacInterceptor(PermissionChecker checker, SessionContext sessionContext) {
        this.checker = checker;
        this.sessionContext = sessionContext;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod method)) {
            return true;
        }

        RequirePermission annotation = method.getMethodAnnotation(RequirePermission.class);
        if (annotation == null) {
            return true;
        }

        String subject = sessionContext.getSubject();
        if (subject == null || subject.isBlank()) {
            throw new BusinessException(CommonErrorCode.UNAUTHORIZED, "unauthorized");
        }

        if (!checker.hasPermission(subject, annotation.value())) {
            throw new BusinessException(CommonErrorCode.FORBIDDEN, "permission denied");
        }

        return true;
    }
}
