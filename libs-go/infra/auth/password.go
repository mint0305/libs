package auth

import (
	"context"
	"errors"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidCredentials  = errors.New("invalid credentials")
	ErrProviderNotFound    = errors.New("login provider not found")
	ErrProviderDisabled    = errors.New("login provider is disabled")
	ErrPasswordAuthMissing = errors.New("password authentication is not configured")
)

type PasswordAccount struct {
	Subject      string
	Email        string
	PasswordHash string
	Disabled     bool
	Claims       map[string]interface{}
}

type PasswordLookupFunc func(ctx context.Context, username string) (*PasswordAccount, error)

type PasswordAuthenticator struct {
	Lookup PasswordLookupFunc
}

func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

func CheckPasswordHash(password, hash string) error {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
}

func (a *PasswordAuthenticator) IsConfigured() bool {
	return a != nil && a.Lookup != nil
}

func (a *PasswordAuthenticator) Authenticate(ctx context.Context, username, password string) (*PasswordAccount, error) {
	if !a.IsConfigured() {
		return nil, ErrPasswordAuthMissing
	}

	username = strings.TrimSpace(username)
	password = strings.TrimSpace(password)
	if username == "" || password == "" {
		return nil, ErrInvalidCredentials
	}

	account, err := a.Lookup(ctx, username)
	if err != nil {
		return nil, err
	}
	if account == nil || account.Disabled || strings.TrimSpace(account.PasswordHash) == "" {
		return nil, ErrInvalidCredentials
	}
	if err := CheckPasswordHash(password, account.PasswordHash); err != nil {
		return nil, ErrInvalidCredentials
	}
	if account.Subject == "" {
		account.Subject = account.Email
	}
	if account.Claims == nil {
		account.Claims = map[string]interface{}{}
	}
	return account, nil
}

type SessionTokenOptions struct {
	Issuer string
	TTL    time.Duration
}

func IssueSessionToken(subject string, extraClaims map[string]interface{}, opts SessionTokenOptions) (string, error) {
	privateKey, err := PrivateKey()
	if err != nil {
		return "", err
	}

	if opts.Issuer == "" {
		opts.Issuer = "ops-platform"
	}
	if opts.TTL <= 0 {
		opts.TTL = 24 * time.Hour
	}

	claims := map[string]interface{}{
		"sub": subject,
		"exp": ExpireIn(opts.TTL),
		"iat": time.Now().Unix(),
		"iss": opts.Issuer,
	}
	for key, value := range extraClaims {
		claims[key] = value
	}

	return GenJwt(claims, privateKey)
}

type TokenIssuerFunc func(ctx context.Context, account *PasswordAccount) (string, error)

type PasswordLoginProvider struct {
	ProviderName  string
	Authenticator *PasswordAuthenticator
	IssueToken    TokenIssuerFunc
}

func (p *PasswordLoginProvider) Name() string {
	if p == nil || strings.TrimSpace(p.ProviderName) == "" {
		return "password"
	}
	return strings.TrimSpace(p.ProviderName)
}

func (p *PasswordLoginProvider) Enabled() bool {
	return p != nil && p.Authenticator != nil && p.Authenticator.IsConfigured() && p.IssueToken != nil
}

func (p *PasswordLoginProvider) Login(ctx context.Context, username, password string) (string, error) {
	if !p.Enabled() {
		return "", ErrProviderDisabled
	}
	account, err := p.Authenticator.Authenticate(ctx, username, password)
	if err != nil {
		return "", err
	}
	return p.IssueToken(ctx, account)
}
