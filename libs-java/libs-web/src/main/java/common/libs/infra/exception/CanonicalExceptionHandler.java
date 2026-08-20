package common.libs.infra.exception;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class CanonicalExceptionHandler {
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<CanonicalErrorResponse> handleBusinessException(BusinessException exception, HttpServletRequest request) {
        log.error(exception.getMessage(), exception);
        CanonicalErrorResponse body = CanonicalErrorResponse.builder()
                .error(exception.getErrorCode().getCode())
                .message(exception.getMessage())
                .details(exception.getDetails())
                .path(request.getRequestURI())
                .timestamp(now())
                .requestId(requestId(request))
                .build();

        return ResponseEntity.status(exception.getErrorCode().getStatus()).body(body);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<CanonicalErrorResponse> handleResponseStatusException(ResponseStatusException exception, HttpServletRequest request) {
        log.error(exception.getMessage(), exception);
        HttpStatus status = HttpStatus.resolve(exception.getStatusCode().value());
        if (status == null) {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }

        CommonErrorCode errorCode = convertToErrorCode(status);
        CanonicalErrorResponse body = CanonicalErrorResponse.builder()
                .error(errorCode.getCode())
                .message(exception.getReason())
                .path(request.getRequestURI())
                .timestamp(now())
                .requestId(requestId(request))
                .build();

        return ResponseEntity.status(status).body(body);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<CanonicalErrorResponse> handleException(Exception exception, HttpServletRequest request) {
        log.error(exception.getMessage(), exception);

        CanonicalErrorResponse body = CanonicalErrorResponse.builder()
                .error(CommonErrorCode.INTERNAL_ERROR.getCode())
                .message("服务器内部错误")
                .path(request.getRequestURI())
                .timestamp(now())
                .requestId(requestId(request))
                .build();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    private CommonErrorCode convertToErrorCode(HttpStatus status) {
        return switch (status) {
            case UNAUTHORIZED -> CommonErrorCode.UNAUTHORIZED;
            case FORBIDDEN -> CommonErrorCode.FORBIDDEN;
            case NOT_FOUND -> CommonErrorCode.NOT_FOUND;
            case CONFLICT -> CommonErrorCode.RESOURCE_ALREADY_EXISTS;
            case INTERNAL_SERVER_ERROR -> CommonErrorCode.INTERNAL_ERROR;
            default -> CommonErrorCode.INVALID_INPUT;
        };
    }

    private String now() {
        return OffsetDateTime.now(ZoneOffset.UTC).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    private String requestId(HttpServletRequest request) {
        Object value = request.getAttribute(common.libs.mvc.RequestIdFilter.REQUEST_ID_ATTR);
        return value == null ? null : value.toString();
    }
}
