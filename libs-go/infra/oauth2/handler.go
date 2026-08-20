package oauth2

import (
	"context"
	"errors"
	"strings"

	"common.libs/web"

	"github.com/gin-gonic/gin"
)

const AccessTokenCookieName = "ACCESS_TOKEN"

type loginRequest struct {
	Username string `json:"username" form:"username"`
	Password string `json:"password" form:"password"`
}

func (r *loginRequest) normalize() {
	r.Username = strings.TrimSpace(r.Username)
	r.Password = strings.TrimSpace(r.Password)
}

type loginResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}

type LoginService interface {
	IsConfigured() bool
	Login(ctx context.Context, username, password string) (string, error)
}

type Handler struct {
	service LoginService
}

func NewHandler(service LoginService) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Login(c *gin.Context) {
	if h == nil || h.service == nil || !h.service.IsConfigured() {
		web.Error(c, 503, web.ErrExternalService, "oauth2 login is not configured")
		return
	}

	var req loginRequest
	if err := c.ShouldBind(&req); err != nil {
		web.BadRequest(c, "username and password are required")
		return
	}
	req.normalize()
	if req.Username == "" || req.Password == "" {
		web.BadRequest(c, "username and password are required")
		return
	}

	accessToken, err := h.service.Login(c.Request.Context(), req.Username, req.Password)
	if err != nil {
		if errors.Is(err, ErrInvalidCredentials) {
			web.Unauthorized(c, "invalid credentials")
			return
		}
		if errors.Is(err, ErrNotConfigured) {
			web.Error(c, 503, web.ErrExternalService, "oauth2 login is not configured")
			return
		}
		web.InternalError(c, errors.New("failed to complete oauth2 login"))
		return
	}

	c.SetCookie(AccessTokenCookieName, accessToken, 24*3600, "/", "", false, true)
	web.OK(c, loginResponse{
		Success: true,
		Message: "Login successful",
	})
}

func (h *Handler) Logout(c *gin.Context) {
	c.SetCookie(AccessTokenCookieName, "", -1, "/", "", false, true)
	web.OK(c, loginResponse{
		Success: true,
		Message: "Logout successful",
	})
}
