package common.libs.infra.exception;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {
    private final AppErrorCode errorCode;
    private final Object details;

    public BusinessException(AppErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
        this.details = null;
    }

    public BusinessException(AppErrorCode errorCode, String message, Object details) {
        super(message);
        this.errorCode = errorCode;
        this.details = details;
    }
}
