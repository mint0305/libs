package web

import (
	"strings"

	"github.com/gin-gonic/gin"
)

const (
	VersionContextKey = "api_version"
	VersionHeaderKey  = "X-API-Version"
)

// VersionMiddleware extracts the API version from:
// 1. X-API-Version header
// 2. URL path prefix (/v1/, /v2/)
func VersionMiddleware(defaultVersion string) gin.HandlerFunc {
	return func(c *gin.Context) {
		version := c.GetHeader(VersionHeaderKey)

		if version == "" {
			parts := strings.Split(c.Request.URL.Path, "/")
			for _, p := range parts {
				if strings.HasPrefix(p, "v") && len(p) > 1 && p[1] >= '0' && p[1] <= '9' {
					version = p
					break
				}
			}
		}

		if version == "" {
			version = defaultVersion
		}

		c.Set(VersionContextKey, version)
		c.Next()
	}
}

// VersionFromContext returns the API version from context.
func VersionFromContext(c *gin.Context) string {
	return c.GetString(VersionContextKey)
}
