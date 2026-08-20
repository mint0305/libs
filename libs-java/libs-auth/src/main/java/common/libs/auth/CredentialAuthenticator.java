package common.libs.auth;

@FunctionalInterface
public interface CredentialAuthenticator {
    AuthenticatedPrincipal authenticate(String username, String password);
}
