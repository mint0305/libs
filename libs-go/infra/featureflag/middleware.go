package featureflag

import (
	"context"

	"github.com/gin-gonic/gin"
)

// Middleware injects the feature flag provider into the request context.
func Middleware(provider Provider) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx := context.WithValue(c.Request.Context(), flagsKey, provider)
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}
