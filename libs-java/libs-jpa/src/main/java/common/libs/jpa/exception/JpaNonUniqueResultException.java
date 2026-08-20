package common.libs.jpa.exception;

public class JpaNonUniqueResultException extends JpaQueryException {
    public JpaNonUniqueResultException(String message) {
        super(message);
    }
}
