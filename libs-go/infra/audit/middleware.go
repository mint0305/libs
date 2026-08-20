package audit

import (
	"time"

	"github.com/gin-gonic/gin"
)

// Middleware returns a Gin middleware that logs audit entries after the handler completes.
// Only audits successful mutations (non-GET, status < 400).
func Middleware(logger AuditLogger) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()

		if c.Writer.Status() >= 400 {
			return
		}
		method := c.Request.Method
		if method == "GET" || method == "OPTIONS" || method == "HEAD" {
			return
		}

		entry := AuditEntry{
			Timestamp: time.Now(),
			Actor:     c.GetString("email"),
			Action:    method + " " + c.Request.URL.Path,
			Resource:  c.Request.URL.Path,
			IP:        c.ClientIP(),
		}
		logger.Log(entry)
	}
}
