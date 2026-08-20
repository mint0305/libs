package web

import (
	"io"

	"github.com/gin-gonic/contrib/cors"
	"github.com/gin-gonic/gin"
)

// EngineConfig configures shared Gin engine bootstrap behavior.
type EngineConfig struct {
	GinMode                      string
	DisableTrailingSlashRedirect bool
	DisableFixedPathRedirect     bool
	DisableExtraSlash            bool
	DisableRequestID             bool
	DisableAccessLog             bool
	DisableRecovery              bool
	Recovery                     gin.HandlerFunc
	CORS                         *cors.Config
	HealthPath                   string
	HealthText                   string
}

// NewEngine creates a Gin engine with reusable baseline middleware/config.
func NewEngine(cfg EngineConfig) *gin.Engine {
	if cfg.GinMode != "" {
		gin.SetMode(cfg.GinMode)
	}

	r := gin.New()
	if !cfg.DisableRequestID {
		r.Use(RequestID())
	}
	if cfg.DisableTrailingSlashRedirect {
		r.RedirectTrailingSlash = false
	}
	if cfg.DisableFixedPathRedirect {
		r.RedirectFixedPath = false
	}
	if cfg.DisableExtraSlash {
		r.RemoveExtraSlash = false
	}

	if !cfg.DisableRecovery {
		if cfg.Recovery != nil {
			r.Use(cfg.Recovery)
		} else {
			r.Use(gin.Recovery())
		}
	}

	if cfg.DisableAccessLog {
		r.Use(gin.LoggerWithConfig(gin.LoggerConfig{Output: io.Discard}))
	}

	if cfg.CORS != nil {
		r.Use(cors.New(*cfg.CORS))
	}

	if cfg.HealthPath != "" {
		healthText := cfg.HealthText
		if healthText == "" {
			healthText = "UP"
		}
		r.GET(cfg.HealthPath, func(ctx *gin.Context) {
			ctx.String(200, healthText)
		})
	}

	return r
}
