package audit

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

type mockLogger struct {
	entries []AuditEntry
}

func (m *mockLogger) Log(entry AuditEntry) {
	m.entries = append(m.entries, entry)
}

func TestMiddlewareLogsPostRequests(t *testing.T) {
	gin.SetMode(gin.TestMode)
	ml := &mockLogger{}
	r := gin.New()
	r.Use(Middleware(ml))
	r.POST("/api/users", func(c *gin.Context) {
		c.Set("email", "test@test.com")
		c.Status(http.StatusCreated)
	})

	req := httptest.NewRequest(http.MethodPost, "/api/users", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if len(ml.entries) != 1 {
		t.Fatalf("expected 1 audit entry, got %d", len(ml.entries))
	}
	if ml.entries[0].Action != "POST /api/users" {
		t.Fatalf("unexpected action: %s", ml.entries[0].Action)
	}
}

func TestMiddlewareSkipsGetRequests(t *testing.T) {
	gin.SetMode(gin.TestMode)
	ml := &mockLogger{}
	r := gin.New()
	r.Use(Middleware(ml))
	r.GET("/api/users", func(c *gin.Context) { c.Status(http.StatusOK) })

	req := httptest.NewRequest(http.MethodGet, "/api/users", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if len(ml.entries) != 0 {
		t.Fatalf("expected 0 audit entries for GET, got %d", len(ml.entries))
	}
}

func TestMiddlewareSkipsErrors(t *testing.T) {
	gin.SetMode(gin.TestMode)
	ml := &mockLogger{}
	r := gin.New()
	r.Use(Middleware(ml))
	r.POST("/api/users", func(c *gin.Context) { c.Status(http.StatusInternalServerError) })

	req := httptest.NewRequest(http.MethodPost, "/api/users", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if len(ml.entries) != 0 {
		t.Fatalf("expected 0 audit entries for error, got %d", len(ml.entries))
	}
}
