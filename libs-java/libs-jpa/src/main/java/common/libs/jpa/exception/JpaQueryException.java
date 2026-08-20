package common.libs.jpa.exception;

public class JpaQueryException extends RuntimeException {
    public JpaQueryException(String message) {
        super(message);
    }

    public JpaQueryException(String message, Throwable cause) {
        super(message, cause);
    }
}
