package ratelimit

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestTokenBucketAllowsUntilExhausted(t *testing.T) {
	tb := NewTokenBucket(3, 0)
	ctx := context.Background()

	for i := 0; i < 3; i++ {
		if !tb.Allow(ctx, "user1") {
			t.Fatalf("request %d should be allowed", i)
		}
	}
	if tb.Allow(ctx, "user1") {
		t.Fatal("request 4 should be denied")
	}
}

func TestTokenBucketIsPerKey(t *testing.T) {
	tb := NewTokenBucket(1, 0)
	ctx := context.Background()

	if !tb.Allow(ctx, "a") {
		t.Fatal("a should be allowed")
	}
	if !tb.Allow(ctx, "b") {
		t.Fatal("b should be allowed")
	}
	if tb.Allow(ctx, "a") {
		t.Fatal("a should be denied")
	}
}

func TestMiddlewareReturns429(t *testing.T) {
	gin.SetMode(gin.TestMode)
	limiter := NewTokenBucket(1, 0)
	r := gin.New()
	r.Use(Middleware(limiter, func(c *gin.Context) string { return "test" }))
	r.GET("/test", func(c *gin.Context) { c.Status(http.StatusOK) })

	req1 := httptest.NewRequest(http.MethodGet, "/test", nil)
	rec1 := httptest.NewRecorder()
	r.ServeHTTP(rec1, req1)
	if rec1.Code != http.StatusOK {
		t.Fatalf("first request should be 200, got %d", rec1.Code)
	}

	req2 := httptest.NewRequest(http.MethodGet, "/test", nil)
	rec2 := httptest.NewRecorder()
	r.ServeHTTP(rec2, req2)
	if rec2.Code != http.StatusTooManyRequests {
		t.Fatalf("second request should be 429, got %d", rec2.Code)
	}
}
