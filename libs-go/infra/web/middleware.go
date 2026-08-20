package web

import "github.com/gin-gonic/gin"

// MiddlewareOption configures the standard middleware stack.
type MiddlewareOption func(*middlewareConfig)

type middlewareConfig struct {
	skipPaths map[string]bool
}

// WithSkipLogPaths sets paths to skip in request logging.
func WithSkipLogPaths(paths ...string) MiddlewareOption {
	return func(cfg *middlewareConfig) {
		cfg.skipPaths = make(map[string]bool)
		for _, p := range paths {
			cfg.skipPaths[p] = true
		}
	}
}

// StandardMiddleware returns the standard middleware stack for Go services:
// RequestID + RequestLogger.
// Recovery and CORS are handled by NewEngine via EngineConfig.
func StandardMiddleware(opts ...MiddlewareOption) []gin.HandlerFunc {
	cfg := &middlewareConfig{}
	for _, opt := range opts {
		opt(cfg)
	}

	skipPaths := defaultSkipLogPaths
	if cfg.skipPaths != nil {
		skipPaths = cfg.skipPaths
	}

	return []gin.HandlerFunc{
		RequestID(),
		RequestLoggerWithPaths(skipPaths),
	}
}
