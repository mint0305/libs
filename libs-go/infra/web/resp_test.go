package web

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestErrorConstants(t *testing.T) {
	if ErrInvalidInput == "" {
		t.Fatal("ErrInvalidInput should not be empty")
	}
}

func TestError(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(RequestID())
	r.GET("/test", func(c *gin.Context) {
		Error(c, http.StatusUnprocessableEntity, ErrInvalidInput, "invalid data")
	})

	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body ErrorResponse
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("response body is not valid JSON: %v", err)
	}
	if body.Error != ErrInvalidInput {
		t.Fatalf("expected error %q, got %q", ErrInvalidInput, body.Error)
	}
	if body.Message != "invalid data" {
		t.Fatalf("expected message 'invalid data', got %q", body.Message)
	}
	if body.RequestID == "" {
		t.Fatal("expected requestId to be set")
	}
	if body.Path != "/test" {
		t.Fatalf("expected path /test, got %q", body.Path)
	}
	if _, err := time.Parse(time.RFC3339, body.Timestamp); err != nil {
		t.Fatalf("body timestamp not RFC3339: %v", err)
	}
}

func TestMissingField(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.POST("/resource", func(c *gin.Context) {
		MissingField(c, "name")
	})

	req := httptest.NewRequest(http.MethodPost, "/resource", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}

	var body ErrorResponse
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("response body is not valid JSON: %v", err)
	}
	if body.Error != ErrMissingField {
		t.Fatalf("expected error %q, got %q", ErrMissingField, body.Error)
	}
	if body.Details == nil {
		t.Fatal("expected details to be non-nil")
	}
	field, ok := body.Details["field"]
	if !ok {
		t.Fatal("expected details to contain 'field' key")
	}
	if field != "name" {
		t.Fatalf("expected details.field to be 'name', got %v", field)
	}
	if body.Path != "/resource" {
		t.Fatalf("expected path /resource, got %q", body.Path)
	}
	if _, err := time.Parse(time.RFC3339, body.Timestamp); err != nil {
		t.Fatalf("body timestamp not RFC3339: %v", err)
	}
}
