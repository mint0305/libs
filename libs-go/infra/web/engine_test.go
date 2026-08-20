package web

import (
	"net/http"
	"net/http/httptest"
	"testing"

	cors "github.com/gin-gonic/contrib/cors"
	"github.com/gin-gonic/gin"
)

func TestNewEngineAppliesRedirectFlagsAndHealthRoute(t *testing.T) {
	r := NewEngine(EngineConfig{
		GinMode:                      "release",
		DisableTrailingSlashRedirect: true,
		DisableFixedPathRedirect:     true,
		DisableExtraSlash:            true,
		HealthPath:                   "/",
		HealthText:                   "UP",
	})

	if r.RedirectTrailingSlash {
		t.Fatal("RedirectTrailingSlash should be disabled")
	}
	if r.RedirectFixedPath {
		t.Fatal("RedirectFixedPath should be disabled")
	}
	if r.RemoveExtraSlash {
		t.Fatal("RemoveExtraSlash should be disabled")
	}

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	if body := w.Body.String(); body != "UP" {
		t.Fatalf("expected health body UP, got %q", body)
	}
}

func TestNewEngineAppliesCORSConfig(t *testing.T) {
	r := NewEngine(EngineConfig{
		DisableAccessLog: true,
		CORS: &cors.Config{
			AllowedOrigins: []string{"http://localhost:5174"},
			AllowedMethods: []string{"GET", "POST"},
			AllowedHeaders: []string{"Content-Type"},
		},
	})

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/any", nil)
	req.Header.Set("Origin", "http://localhost:5174")
	req.Header.Set("Access-Control-Request-Method", "GET")
	r.ServeHTTP(w, req)

	if got := w.Header().Get("Access-Control-Allow-Origin"); got != "http://localhost:5174" {
		t.Fatalf("unexpected Access-Control-Allow-Origin: %q", got)
	}
}

func TestNewEngineAddsRequestIDHeader(t *testing.T) {
	r := NewEngine(EngineConfig{})
	r.GET("/test", func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	r.ServeHTTP(w, req)

	if got := w.Header().Get(RequestIDHeader); got == "" {
		t.Fatal("expected request id header to be present")
	}
}
