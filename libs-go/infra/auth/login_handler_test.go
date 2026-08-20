package auth

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

type stubProvider struct {
	name    string
	enabled bool
	token   string
	err     error
}

func (p *stubProvider) Name() string  { return p.name }
func (p *stubProvider) Enabled() bool { return p.enabled }
func (p *stubProvider) Login(_ context.Context, _, _ string) (string, error) {
	if p.err != nil {
		return "", p.err
	}
	return p.token, nil
}

func TestLoginHandler_DefaultProvider(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	handler := NewLoginHandler([]LoginProvider{
		&stubProvider{name: "sso", enabled: true, token: "token-1"},
	}, "sso")
	router.POST("/login", handler.Login)

	req := httptest.NewRequest(http.MethodPost, "/login", strings.NewReader(`{"username":"u","password":"p"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}
	if !strings.Contains(rec.Header().Get("Set-Cookie"), "ACCESS_TOKEN=token-1") {
		t.Fatalf("expected ACCESS_TOKEN cookie, got %q", rec.Header().Get("Set-Cookie"))
	}
}

func TestLoginHandler_UnknownProvider(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	handler := NewLoginHandler([]LoginProvider{
		&stubProvider{name: "sso", enabled: true, token: "token-1"},
	}, "sso")
	router.POST("/login", handler.Login)

	req := httptest.NewRequest(http.MethodPost, "/login", strings.NewReader(`{"provider":"password","username":"u","password":"p"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d", rec.Code)
	}
}

func TestLoginHandler_InvalidCredentials(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	handler := NewLoginHandler([]LoginProvider{
		&stubProvider{name: "password", enabled: true, err: ErrInvalidCredentials},
	}, "password")
	router.POST("/login", handler.Login)

	req := httptest.NewRequest(http.MethodPost, "/login", strings.NewReader(`{"provider":"password","username":"u","password":"p"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401, got %d", rec.Code)
	}
}

func TestLoginHandler_ProviderDisabled(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	handler := NewLoginHandler([]LoginProvider{
		&stubProvider{name: "password", enabled: false},
	}, "password")
	router.POST("/login", handler.Login)

	req := httptest.NewRequest(http.MethodPost, "/login", strings.NewReader(`{"provider":"password","username":"u","password":"p"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected status 503, got %d", rec.Code)
	}
}

func TestPasswordAuthenticator_Authenticate(t *testing.T) {
	authn := &PasswordAuthenticator{
		Lookup: func(_ context.Context, username string) (*PasswordAccount, error) {
			if username != "admin@example.com" {
				return nil, nil
			}
			hash, err := HashPassword("secret123")
			if err != nil {
				return nil, err
			}
			return &PasswordAccount{
				Subject:      "admin@example.com",
				Email:        "admin@example.com",
				PasswordHash: hash,
			}, nil
		},
	}

	account, err := authn.Authenticate(context.Background(), "admin@example.com", "secret123")
	if err != nil {
		t.Fatalf("Authenticate() error = %v", err)
	}
	if account.Email != "admin@example.com" {
		t.Fatalf("Email = %q, want admin@example.com", account.Email)
	}
}

func TestPasswordAuthenticator_InvalidCredentials(t *testing.T) {
	authn := &PasswordAuthenticator{
		Lookup: func(_ context.Context, _ string) (*PasswordAccount, error) {
			hash, err := HashPassword("secret123")
			if err != nil {
				return nil, err
			}
			return &PasswordAccount{
				Subject:      "admin@example.com",
				Email:        "admin@example.com",
				PasswordHash: hash,
			}, nil
		},
	}

	_, err := authn.Authenticate(context.Background(), "admin@example.com", "wrong")
	if !errors.Is(err, ErrInvalidCredentials) {
		t.Fatalf("expected ErrInvalidCredentials, got %v", err)
	}
}
