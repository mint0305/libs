package auth

import (
	"strings"

	"github.com/gin-gonic/gin"
	"common.libs/web"
)

func parseClaims(token string) (map[string]interface{}, error) {
	publicKey, err := PublicKey()
	if err != nil {
		return nil, err
	}

	claims, err := ParseMap(token, publicKey)
	if err != nil {
		return nil, err
	}

	return claims, nil
}

// AuthMiddleware returns a middleware that authenticates requests using the
// ACCESS_TOKEN cookie. It extracts email and superAdmin claims.
func AuthMiddleware() gin.HandlerFunc {
	return AuthMiddlewareWithOptions(AuthOptions{})
}

// AuthOptions configures the auth middleware behavior.
type AuthOptions struct {
	// TrustXUserEmail enables trusting the X-User-Email header as a fallback
	// authentication method. This is useful when the service sits behind a
	// gateway proxy that validates JWT and forwards the email.
	TrustXUserEmail bool
}

// AuthMiddlewareWithOptions returns a configurable auth middleware.
// It checks authentication sources in order:
//  1. X-User-Email header (when TrustXUserEmail is enabled)
//  2. ACCESS_TOKEN cookie (JWT validation)
func AuthMiddlewareWithOptions(opts AuthOptions) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Trust X-User-Email from gateway proxy (when enabled).
		if opts.TrustXUserEmail {
			if email := strings.TrimSpace(c.GetHeader("X-User-Email")); email != "" {
				c.Set("email", email)
				c.Next()
				return
			}
		}

		// 2. Fall back to JWT cookie validation.
		token, err := c.Cookie("ACCESS_TOKEN")
		if err != nil {
			web.Unauthorized(c, "missing authentication information")
			c.Abort()
			return
		}

		claims, err := parseClaims(token)
		if err != nil {
			web.Unauthorized(c, "authentication information is invalid or expired")
			c.Abort()
			return
		}

		c.Set("email", claims["sub"])
		c.Set("superAdmin", claims["superAdmin"])
		c.Next()
	}
}

