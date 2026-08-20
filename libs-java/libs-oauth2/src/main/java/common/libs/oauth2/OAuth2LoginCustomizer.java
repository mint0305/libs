package common.libs.oauth2;

public interface OAuth2LoginCustomizer {

    /**
     * Called after OAuth2 token is obtained and email is verified,
     * but before the session JWT is generated.
     *
     * @param context provides email from OAuth2, login params, and writable session attributes
     * @return true to proceed with login, false to reject
     */
    default boolean onLogin(LoginContext context) {
        return true;
    }
}
