package oauth2

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"net/http"
	"time"

	infraauth "common.libs/auth"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/oauth2"
)

var (
	ErrNotConfigured      = errors.New("oauth2 login is not configured")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

type Service struct {
	oauth2Config  *oauth2.Config
	jwksURI       string
	tlsSkipVerify bool
	issuer        string
	customizer    SessionCustomizer
}

func NewService(cfg Config, customizer SessionCustomizer) *Service {
	issuer := cfg.OAuth2.Issuer
	if issuer == "" {
		issuer = "ops-platform"
	}
	return &Service{
		oauth2Config: &oauth2.Config{
			ClientID:     cfg.OAuth2.ClientID,
			ClientSecret: cfg.OAuth2.ClientSecret,
			Endpoint: oauth2.Endpoint{
				TokenURL: cfg.OAuth2.TokenEndpoint,
			},
			Scopes: cfg.OAuth2.Scopes,
		},
		jwksURI:       cfg.OAuth2.JWKSURI,
		tlsSkipVerify: cfg.OAuth2.TLSSkipVerify,
		issuer:        issuer,
		customizer:    customizer,
	}
}

func (s *Service) IsConfigured() bool {
	if s == nil || s.oauth2Config == nil {
		return false
	}
	return s.oauth2Config.ClientID != "" &&
		s.oauth2Config.ClientSecret != "" &&
		s.oauth2Config.Endpoint.TokenURL != "" &&
		s.jwksURI != ""
}

func (s *Service) Login(ctx context.Context, username, password string) (string, error) {
	if !s.IsConfigured() {
		return "", ErrNotConfigured
	}

	httpClient := &http.Client{
		Transport: &http.Transport{
			TLSClientConfig: &tls.Config{InsecureSkipVerify: s.tlsSkipVerify},
		},
	}
	oauthCtx := context.WithValue(ctx, oauth2.HTTPClient, httpClient)
	token, err := s.oauth2Config.PasswordCredentialsToken(oauthCtx, username, password)
	if err != nil {
		return "", fmt.Errorf("%w: %v", ErrInvalidCredentials, err)
	}

	email, err := parseEmailFromOAuthToken(token.AccessToken, s.jwksURI)
	if err != nil {
		return "", fmt.Errorf("%w: %v", ErrInvalidCredentials, err)
	}

	privateKey, err := infraauth.PrivateKey()
	if err != nil {
		return "", fmt.Errorf("failed to read jwt private key: %w", err)
	}

	claims := map[string]interface{}{
		"email": email,
		"exp":   infraauth.ExpireIn(24 * time.Hour),
		"iat":   time.Now().Unix(),
		"iss":   s.issuer,
		"sub":   email,
	}

	if s.customizer != nil {
		extra, err := s.customizer.OnLogin(ctx, email)
		if err != nil {
			return "", err
		}
		for k, v := range extra {
			claims[k] = v
		}
	}

	accessToken, err := infraauth.GenJwt(claims, privateKey)
	if err != nil {
		return "", fmt.Errorf("failed to generate access token: %w", err)
	}

	return accessToken, nil
}

func parseEmailFromOAuthToken(tokenString, jwksURI string) (string, error) {
	keyFunc := func(token *jwt.Token) (interface{}, error) {
		if kid, ok := token.Header["kid"].(string); ok {
			return infraauth.GetPublicKeyFromJWKS(jwksURI, kid)
		}
		key, err := infraauth.GetFirstPublicKeyFromJWKS(jwksURI)
		if err != nil {
			return nil, errors.New("no kid header and failed to fetch JWKS key")
		}
		return key, nil
	}

	claims, err := infraauth.Parse(tokenString, keyFunc)
	if err != nil {
		return "", err
	}

	mapClaims, ok := claims.(jwt.MapClaims)
	if !ok {
		return "", errors.New("invalid token claims")
	}

	email, _ := mapClaims["email"].(string)
	if email == "" {
		return "", errors.New("email claim is missing")
	}
	return email, nil
}
