package oauth2

import (
	"context"
	"errors"
	"strings"

	infraauth "common.libs/auth"
)

type providerAdapter struct {
	name    string
	service LoginService
}

func NewProvider(name string, service LoginService) infraauth.LoginProvider {
	return &providerAdapter{
		name:    strings.TrimSpace(name),
		service: service,
	}
}

func (p *providerAdapter) Name() string {
	if p == nil || p.name == "" {
		return "sso"
	}
	return p.name
}

func (p *providerAdapter) Enabled() bool {
	return p != nil && p.service != nil && p.service.IsConfigured()
}

func (p *providerAdapter) Login(ctx context.Context, username, password string) (string, error) {
	if !p.Enabled() {
		return "", infraauth.ErrProviderDisabled
	}
	token, err := p.service.Login(ctx, username, password)
	if err != nil {
		switch {
		case errors.Is(err, ErrInvalidCredentials):
			return "", infraauth.ErrInvalidCredentials
		case errors.Is(err, ErrNotConfigured):
			return "", infraauth.ErrProviderDisabled
		default:
			return "", err
		}
	}
	return token, nil
}
