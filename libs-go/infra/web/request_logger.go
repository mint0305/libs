package web

import (
	"time"

	corelog "common.libs/core/log"
	"github.com/gin-gonic/gin"
)

var defaultSkipLogPaths = map[string]bool{
	"/health":          true,
	"/ready":           true,
	"/health/detailed": true,
	"/":                true,
}

// RequestLogger returns a Gin middleware that logs each request with structured fields.
// It generates a unique request ID and attaches it to the response headers.
func RequestLogger() gin.HandlerFunc {
	return RequestLoggerWithPaths(defaultSkipLogPaths)
}

// RequestLoggerWithPaths returns a RequestLogger with custom skip paths.
// Paths in the skipPaths map will not be logged (typically health/readiness endpoints).
func RequestLoggerWithPaths(skipPaths map[string]bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		requestID := c.GetString(RequestIDContextKey)
		if requestID == "" {
			requestID = newRequestID()
			c.Set(RequestIDContextKey, requestID)
			c.Header(RequestIDHeader, requestID)
		}

		path := c.Request.URL.Path
		skip := skipPaths[path]

		start := time.Now()
		c.Next()

		if skip {
			return
		}

		duration := time.Since(start)
		status := c.Writer.Status()
		method := c.Request.Method

		fields := []corelog.Field{
			corelog.KV("request_id", requestID),
			corelog.KV("method", method),
			corelog.KV("path", path),
			corelog.KV("status", status),
			corelog.KV("duration_ms", duration.Milliseconds()),
			corelog.KV("user_agent", c.Request.UserAgent()),
		}

		if email := c.GetString("email"); email != "" {
			fields = append(fields, corelog.KV("caller_type", "user"), corelog.KV("email", email))
		}

		switch {
		case status >= 500:
			corelog.Error(nil, "request completed with server error", fields...)
		case status >= 400:
			corelog.Warn("request completed with client error", fields...)
		default:
			corelog.Info("request completed", fields...)
		}
	}
}
