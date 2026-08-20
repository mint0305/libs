package common.libs.jpa.exception;

public class JpaNotFoundException extends JpaQueryException {
    public JpaNotFoundException(String message) {
        super(message);
    }
}
