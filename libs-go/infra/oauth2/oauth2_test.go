package oauth2

import (
	"context"
	"testing"
)

func TestLoadConfig(t *testing.T) {
	env := newTestEnv(map[string]interface{}{
		"oauth2": map[string]interface{}{
			"token-endpoint":   "https://sts.example.com/token",
			"jwks-uri":         "https://sts.example.com/keys",
			"client-id":        "my-app",
			"client-secret":    "secret",
			"scopes":           []interface{}{"openid", "email"},
			"tls-skip-verify":  true,
			"issuer":           "my-service",
		},
	})

	cfg := LoadConfig(env)

	if cfg.OAuth2.TokenEndpoint != "https://sts.example.com/token" {
		t.Errorf("expected token endpoint, got %q", cfg.OAuth2.TokenEndpoint)
	}
	if cfg.OAuth2.JWKSURI != "https://sts.example.com/keys" {
		t.Errorf("expected jwks uri, got %q", cfg.OAuth2.JWKSURI)
	}
	if cfg.OAuth2.ClientID != "my-app" {
		t.Errorf("expected client id, got %q", cfg.OAuth2.ClientID)
	}
	if cfg.OAuth2.ClientSecret != "secret" {
		t.Errorf("expected client secret, got %q", cfg.OAuth2.ClientSecret)
	}
	if len(cfg.OAuth2.Scopes) != 2 {
		t.Errorf("expected 2 scopes, got %d", len(cfg.OAuth2.Scopes))
	}
	if !cfg.OAuth2.TLSSkipVerify {
		t.Error("expected tls-skip-verify to be true")
	}
	if cfg.OAuth2.Issuer != "my-service" {
		t.Errorf("expected issuer 'my-service', got %q", cfg.OAuth2.Issuer)
	}
}

func TestLoadConfigDefaults(t *testing.T) {
	env := newTestEnv(map[string]interface{}{})

	cfg := LoadConfig(env)

	if len(cfg.OAuth2.Scopes) != 4 {
		t.Errorf("expected 4 default scopes, got %d", len(cfg.OAuth2.Scopes))
	}
	if cfg.OAuth2.TLSSkipVerify {
		t.Error("expected tls-skip-verify to default to false")
	}
	if cfg.OAuth2.Issuer != "" {
		t.Errorf("expected empty issuer, got %q", cfg.OAuth2.Issuer)
	}
}

func TestValidate(t *testing.T) {
	tests := []struct {
		name    string
		cfg     Config
		wantErr bool
	}{
		{
			name: "valid config",
			cfg: Config{OAuth2: OAuth2Config{
				TokenEndpoint: "https://example.com/token",
				JWKSURI:       "https://example.com/keys",
				ClientID:      "id",
				ClientSecret:  "secret",
				Scopes:        []string{"openid"},
			}},
			wantErr: false,
		},
		{
			name: "missing token endpoint",
			cfg: Config{OAuth2: OAuth2Config{
				JWKSURI:      "https://example.com/keys",
				ClientID:     "id",
				ClientSecret: "secret",
				Scopes:       []string{"openid"},
			}},
			wantErr: true,
		},
		{
			name: "empty scopes",
			cfg: Config{OAuth2: OAuth2Config{
				TokenEndpoint: "https://example.com/token",
				JWKSURI:       "https://example.com/keys",
				ClientID:      "id",
				ClientSecret:  "secret",
				Scopes:        []string{},
			}},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := Validate(tt.cfg)
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestIsConfigured(t *testing.T) {
	if IsConfigured(Config{}) {
		t.Error("expected empty config to not be configured")
	}

	cfg := Config{OAuth2: OAuth2Config{
		TokenEndpoint: "https://example.com/token",
		JWKSURI:       "https://example.com/keys",
		ClientID:      "id",
		ClientSecret:  "secret",
	}}
	if !IsConfigured(cfg) {
		t.Error("expected full config to be configured")
	}
}

func TestServiceIsConfigured(t *testing.T) {
	var s *Service
	if s.IsConfigured() {
		t.Error("nil service should not be configured")
	}

	s = NewService(Config{}, nil)
	if s.IsConfigured() {
		t.Error("empty config service should not be configured")
	}

	s = NewService(Config{OAuth2: OAuth2Config{
		TokenEndpoint: "https://example.com/token",
		JWKSURI:       "https://example.com/keys",
		ClientID:      "id",
		ClientSecret:  "secret",
	}}, nil)
	if !s.IsConfigured() {
		t.Error("full config service should be configured")
	}
}

func TestServiceLoginNotConfigured(t *testing.T) {
	s := NewService(Config{}, nil)
	_, err := s.Login(t.Context(), "user", "pass")
	if err != ErrNotConfigured {
		t.Errorf("expected ErrNotConfigured, got %v", err)
	}
}

func TestSessionCustomizerFunc(t *testing.T) {
	called := false
	customizer := SessionCustomizerFunc(func(ctx context.Context, email string) (map[string]interface{}, error) {
		called = true
		if email != "user@example.com" {
			t.Errorf("expected email user@example.com, got %q", email)
		}
		return map[string]interface{}{"role": "admin"}, nil
	})

	claims, err := customizer.OnLogin(t.Context(), "user@example.com")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !called {
		t.Error("customizer was not called")
	}
	if claims["role"] != "admin" {
		t.Errorf("expected role admin, got %v", claims["role"])
	}
}
