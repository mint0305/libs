package web

import (
	"fmt"
	"io"
	"log"
	"os"
	"runtime/debug"
	"time"

	"github.com/gin-gonic/contrib/cors"
	"github.com/gin-gonic/gin"
)

type GinServer struct {
	Engine *gin.Engine
	Port   int
}

// serverError is an internal error response used to avoid importing web/resp here.
type serverError struct {
	Code      string      `json:"code"`
	Message   string      `json:"message"`
	Details   interface{} `json:"details,omitempty"`
	Path      string      `json:"path,omitempty"`
	Timestamp string      `json:"timestamp"`
}

func newServerError(code, message, path string) serverError {
	return serverError{
		Code:      code,
		Message:   message,
		Path:      path,
		Timestamp: time.Now().UTC().Format(time.RFC3339),
	}
}

func (s *GinServer) Start() {
	if port, exists := os.LookupEnv("SERVER_PORT"); exists {
		log.Println("Server Started at Port " + port)
		if err := s.Engine.Run(":" + port); err != nil {
			log.Fatalf("Failed to start server: %v", err)
		}
	} else {
		defaultPort := s.Port
		log.Printf("Server Started at Port %d\n", defaultPort)
		if err := s.Engine.Run(fmt.Sprintf(":%d", defaultPort)); err != nil {
			log.Fatalf("Failed to start server: %v", err)
		}
	}
}

func NewEngin(port int) *GinServer {
	gin.SetMode("release")
	r := gin.New()
	r.RedirectTrailingSlash = false
	r.RedirectFixedPath = false
	r.RemoveExtraSlash = false
	r.HandleMethodNotAllowed = true

	r.NoMethod(func(c *gin.Context) {
		c.JSON(405, newServerError(
			"METHOD_NOT_ALLOWED",
			fmt.Sprintf("Method %s not allowed for this endpoint", c.Request.Method),
			c.Request.URL.Path,
		))
	})

	r.Use(CustomRecovery())
	r.Use(gin.LoggerWithConfig(gin.LoggerConfig{Output: io.Discard}))
	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "CONNECT", "TRACE", "PATCH"},
		AllowedHeaders:   []string{"Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"},
		AllowCredentials: true,
	}))

	return &GinServer{Engine: r, Port: port}
}

func CustomRecovery() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if r := recover(); r != nil {
				log.Printf("Panic recovered: %v", r)
				msg := ""
				switch v := r.(type) {
				case error:
					msg = fmt.Sprintf("Error occurred: %s", v.Error())
				case string:
					msg = fmt.Sprintf("String panic: %s", v)
				default:
					msg = "Unknown Error occurred"
				}
				log.Printf("Panic recovered: %v\nStack Trace:\n%s", r, debug.Stack())
				c.JSON(500, newServerError("INTERNAL_ERROR", msg, c.Request.URL.Path))
				c.Abort()
			}
		}()
		c.Next()
	}
}
