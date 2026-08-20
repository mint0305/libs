package auth

import (
	"context"
	"errors"
	"strings"

	"common.libs/web"

	"github.com/gin-gonic/gin"
)

const AccessTokenCookieName = "ACCESS_TOKEN"

type LoginProvider interface {
	Name() string
	Enabled() bool
	Login(ctx context.Context, username, password string) (string, error)
}

type LoginHandler struct {
	providers       map[string]LoginProvider
	defaultProvider string
}

type loginRequest struct {
	Provider string `json:"provider" form:"provider"`
	Username string `json:"username" form:"username"`
	Password string `json:"password" form:"password"`
}

type loginResponse struct {
	Success  bool   `json:"success"`
	Message  string `json:"message"`
	Provider string `json:"provider,omitempty"`
}

func (r *loginRequest) normalize() {
	r.Provider = strings.TrimSpace(r.Provider)
	r.Username = strings.TrimSpace(r.Username)
	r.Password = strings.TrimSpace(r.Password)
}

func NewLoginHandler(providers []LoginProvider, defaultProvider string) *LoginHandler {
	index := make(map[string]LoginProvider, len(providers))
	for _, provider := range providers {
		if provider == nil {
			continue
		}
		name := strings.TrimSpace(provider.Name())
		if name == "" {
			continue
		}
		index[name] = provider
	}
	return &LoginHandler{
		providers:       index,
		defaultProvider: strings.TrimSpace(defaultProvider),
	}
}

func (h *LoginHandler) Login(c *gin.Context) {
	if h == nil || len(h.providers) == 0 {
		web.Error(c, 503, web.ErrExternalService, "login is not configured")
		return
	}

	var req loginRequest
	if err := c.ShouldBind(&req); err != nil {
		web.BadRequest(c, "username and password are required")
		return
	}
	req.normalize()
	if req.Provider == "" {
		req.Provider = h.defaultProvider
	}
	if req.Provider == "" {
		web.Error(c, 503, web.ErrExternalService, "login is not configured")
		return
	}
	if req.Username == "" || req.Password == "" {
		web.BadRequest(c, "username and password are required")
		return
	}

	provider, ok := h.providers[req.Provider]
	if !ok {
		web.BadRequest(c, "unknown login provider")
		return
	}
	if provider == nil || !provider.Enabled() {
		web.Error(c, 503, web.ErrExternalService, "login provider is not configured")
		return
	}

	accessToken, err := provider.Login(c.Request.Context(), req.Username, req.Password)
	if err != nil {
		switch {
		case errors.Is(err, ErrInvalidCredentials):
			web.Unauthorized(c, "invalid credentials")
			return
		case errors.Is(err, ErrProviderDisabled), errors.Is(err, ErrPasswordAuthMissing):
			web.Error(c, 503, web.ErrExternalService, "login provider is not configured")
			return
		default:
			web.InternalError(c, errors.New("failed to complete login"))
			return
		}
	}

	c.SetCookie(AccessTokenCookieName, accessToken, 24*3600, "/", "", false, true)
	web.OK(c, loginResponse{
		Success:  true,
		Message:  "Login successful",
		Provider: req.Provider,
	})
}

func (h *LoginHandler) Logout(c *gin.Context) {
	c.SetCookie(AccessTokenCookieName, "", -1, "/", "", false, true)
	web.OK(c, loginResponse{
		Success: true,
		Message: "Logout successful",
	})
}
