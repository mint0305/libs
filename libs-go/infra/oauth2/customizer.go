package oauth2

import (
	"context"
)

// SessionCustomizer allows apps to add custom claims to the session JWT
// after successful OAuth2 authentication.
type SessionCustomizer interface {
	// OnLogin is called after the OAuth2 token is obtained and email is verified,
	// but before the session JWT is generated.
	// Return extra claims to include in the JWT, or an error to reject the login.
	OnLogin(ctx context.Context, email string) (map[string]interface{}, error)
}

// SessionCustomizerFunc is a function adapter for SessionCustomizer.
type SessionCustomizerFunc func(ctx context.Context, email string) (map[string]interface{}, error)

func (f SessionCustomizerFunc) OnLogin(ctx context.Context, email string) (map[string]interface{}, error) {
	return f(ctx, email)
}
