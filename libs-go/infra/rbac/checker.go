package rbac

import (
	"strings"

	corelog "common.libs/core/log"
	"github.com/gin-gonic/gin"
	"common.libs/web"
)

// PermissionChecker is a pluggable permission abstraction.
// Different services can provide different implementations: RBAC, ABAC, external policy engines, etc.
type PermissionChecker interface {
	HasPermission(email, code string) bool
}

// RequirePermission returns a Gin middleware that requires an authenticated user
// to have the specified permission. Must be placed after AuthMiddleware.
func RequirePermission(checker PermissionChecker, code string) gin.HandlerFunc {
	return func(c *gin.Context) {
		email := strings.TrimSpace(c.GetString("email"))
		if email == "" {
			web.Unauthorized(c, "unauthorized")
			c.Abort()
			return
		}
		if checker == nil || !checker.HasPermission(email, code) {
			corelog.Warn("permission denied",
				corelog.String("email", email),
				corelog.String("code", code),
				corelog.String("method", c.Request.Method),
				corelog.String("path", c.Request.URL.Path),
			)
			web.Forbidden(c, "permission denied")
			c.Abort()
			return
		}
		c.Next()
	}
}
