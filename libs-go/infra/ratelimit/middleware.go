package ratelimit

import (
	"net/http"

	"common.libs/web"
	"github.com/gin-gonic/gin"
)

// KeyFunc extracts the rate limit key from a request.
type KeyFunc func(c *gin.Context) string

// DefaultKeyFunc uses the client IP as the rate limit key.
func DefaultKeyFunc(c *gin.Context) string {
	return c.ClientIP()
}

// Middleware returns a Gin middleware that enforces rate limiting.
func Middleware(limiter Limiter, keyFn KeyFunc) gin.HandlerFunc {
	if keyFn == nil {
		keyFn = DefaultKeyFunc
	}
	return func(c *gin.Context) {
		key := keyFn(c)
		if !limiter.Allow(c.Request.Context(), key) {
			c.Header("Retry-After", "1")
			web.Error(c, http.StatusTooManyRequests, "RATE_LIMITED", "too many requests")
			c.Abort()
			return
		}
		c.Next()
	}
}
