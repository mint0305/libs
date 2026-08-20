package rbac

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func init() {
	gin.SetMode(gin.TestMode)
}

type fakeChecker struct {
	allowed bool
}

func (f fakeChecker) HasPermission(email, code string) bool {
	return f.allowed
}

func TestRequirePermission_Allows(t *testing.T) {
	r := gin.New()
	r.GET("/secure", func(c *gin.Context) {
		c.Set("email", "user@example.com")
	}, RequirePermission(fakeChecker{allowed: true}, "read:items"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	req := httptest.NewRequest(http.MethodGet, "/secure", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
}

func TestRequirePermission_Denies(t *testing.T) {
	r := gin.New()
	r.GET("/secure", func(c *gin.Context) {
		c.Set("email", "user@example.com")
	}, RequirePermission(fakeChecker{allowed: false}, "read:items"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	req := httptest.NewRequest(http.MethodGet, "/secure", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403, got %d", w.Code)
	}
}

func TestRequirePermission_UnauthorizedWhenNoEmail(t *testing.T) {
	r := gin.New()
	r.GET("/secure", RequirePermission(fakeChecker{allowed: true}, "read:items"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	req := httptest.NewRequest(http.MethodGet, "/secure", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401, got %d", w.Code)
	}
}

func TestRequirePermission_NilChecker(t *testing.T) {
	r := gin.New()
	r.GET("/secure", func(c *gin.Context) {
		c.Set("email", "user@example.com")
	}, RequirePermission(nil, "read:items"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	req := httptest.NewRequest(http.MethodGet, "/secure", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 with nil checker, got %d", w.Code)
	}
}
