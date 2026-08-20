package oauth2

import (
	"fmt"
	"strings"

	infraconfig "common.libs/config"
)

var defaultOAuthScopes = []string{"openid", "profile", "email", "user_impersonation"}

// Config holds OAuth2 configuration settings.
type Config struct {
	OAuth2 OAuth2Config
}

// OAuth2Config holds the OAuth2 provider connection settings.
type OAuth2Config struct {
	TokenEndpoint string
	JWKSURI       string
	ClientID      string
	ClientSecret  string
	Scopes        []string
	TLSSkipVerify bool
	Issuer        string
}

// LoadConfig reads OAuth2 config from the environment.
func LoadConfig(env *infraconfig.Environment) Config {
	return Config{
		OAuth2: OAuth2Config{
			TokenEndpoint: strings.TrimSpace(env.String("oauth2.token-endpoint", "")),
			JWKSURI:       strings.TrimSpace(env.String("oauth2.jwks-uri", "")),
			ClientID:      strings.TrimSpace(env.String("oauth2.client-id", "")),
			ClientSecret:  env.String("oauth2.client-secret", ""),
			Scopes:        env.Strings("oauth2.scopes", defaultOAuthScopes),
			TLSSkipVerify: env.Bool("oauth2.tls-skip-verify", false),
			Issuer:        strings.TrimSpace(env.String("oauth2.issuer", "")),
		},
	}
}

// Validate checks that all required OAuth2 fields are set.
func Validate(cfg Config) error {
	if cfg.OAuth2.TokenEndpoint == "" {
		return fmt.Errorf("oauth2.token-endpoint is required")
	}
	if cfg.OAuth2.JWKSURI == "" {
		return fmt.Errorf("oauth2.jwks-uri is required")
	}
	if cfg.OAuth2.ClientID == "" {
		return fmt.Errorf("oauth2.client-id is required")
	}
	if cfg.OAuth2.ClientSecret == "" {
		return fmt.Errorf("oauth2.client-secret is required")
	}
	if len(cfg.OAuth2.Scopes) == 0 {
		return fmt.Errorf("oauth2.scopes must not be empty")
	}
	return nil
}

// IsConfigured checks whether the OAuth2 config has all required fields.
func IsConfigured(cfg Config) bool {
	return cfg.OAuth2.TokenEndpoint != "" &&
		cfg.OAuth2.JWKSURI != "" &&
		cfg.OAuth2.ClientID != "" &&
		cfg.OAuth2.ClientSecret != ""
}
