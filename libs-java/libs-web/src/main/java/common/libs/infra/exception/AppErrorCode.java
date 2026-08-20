package common.libs.infra.exception;

import org.springframework.http.HttpStatus;

public interface AppErrorCode {
    String getCode();

    HttpStatus getStatus();
}
