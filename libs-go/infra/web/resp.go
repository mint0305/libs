package web

import (
	"fmt"
	"net/http"
	"time"

	corelog "common.libs/core/log"
	"github.com/gin-gonic/gin"
)

// ErrorResponse defines the standard error response format used by handlers.
type ErrorResponse struct {
	Error     string                 `json:"error"`
	Message   string                 `json:"message"`
	RequestID string                 `json:"requestId,omitempty"`
	Path      string                 `json:"path,omitempty"`
	Timestamp string                 `json:"timestamp"`
	Details   map[string]interface{} `json:"details,omitempty"`
}

// ErrorType constants categorize common API errors.
const (
	// Input validation errors.
	ErrInvalidInput   = "INVALID_INPUT"
	ErrMissingField   = "MISSING_REQUIRED_FIELD"
	ErrInvalidEmail   = "INVALID_EMAIL_FORMAT"
	ErrInvalidCluster = "INVALID_CLUSTER_NAME"

	// Authentication and authorization errors.
	ErrUnauthorized      = "UNAUTHORIZED"
	ErrForbidden         = "FORBIDDEN"
	ErrTokenExpired      = "TOKEN_EXPIRED"
	ErrInsufficientPerms = "INSUFFICIENT_PERMISSIONS"

	// Resource errors.
	ErrNotFound        = "NOT_FOUND"
	ErrClusterNotFound = "CLUSTER_NOT_FOUND"
	ErrAlreadyExists   = "RESOURCE_ALREADY_EXISTS"

	// Server errors.
	ErrInternal        = "INTERNAL_ERROR"
	ErrDatabase        = "DATABASE_ERROR"
	ErrExternalService = "EXTERNAL_SERVICE_ERROR"

	// Network errors.
	ErrNetwork = "NETWORK_ERROR"
	ErrTimeout = "REQUEST_TIMEOUT"

	// Kubernetes-specific errors.
	ErrKubernetesApi      = "KUBERNETES_API_ERROR"
	ErrPodNotFound        = "POD_NOT_FOUND"
	ErrDeploymentNotFound = "DEPLOYMENT_NOT_FOUND"
)

func OK(c *gin.Context, data interface{})       { c.JSON(http.StatusOK, data) }
func Created(c *gin.Context, data interface{})  { c.JSON(http.StatusCreated, data) }
func Accepted(c *gin.Context, data interface{}) { c.JSON(http.StatusAccepted, data) }
func NoContent(c *gin.Context)                  { c.Status(http.StatusNoContent) }

func Error(c *gin.Context, statusCode int, errorType string, message string, details ...map[string]interface{}) {
	var d map[string]interface{}
	if len(details) > 0 {
		d = details[0]
	}
	c.JSON(statusCode, ErrorResponse{
		Error:     errorType,
		Message:   message,
		RequestID: RequestIDFromContext(c),
		Path:      c.Request.URL.Path,
		Timestamp: time.Now().Format(time.RFC3339),
		Details:   d,
	})
}

func BadRequest(c *gin.Context, message string) {
	Error(c, http.StatusBadRequest, ErrInvalidInput, message)
}
func MissingField(c *gin.Context, field string) {
	Error(c, http.StatusBadRequest, ErrMissingField,
		fmt.Sprintf("missing required field: %s", field),
		map[string]interface{}{"field": field})
}
func Unauthorized(c *gin.Context, message string) {
	Error(c, http.StatusUnauthorized, ErrUnauthorized, message)
}
func Forbidden(c *gin.Context, message string) {
	Error(c, http.StatusForbidden, ErrForbidden, message)
}
func NotFound(c *gin.Context, message string) {
	Error(c, http.StatusNotFound, ErrNotFound, message)
}
func ClusterNotFound(c *gin.Context, cluster string) {
	Error(c, http.StatusNotFound, ErrClusterNotFound,
		fmt.Sprintf("cluster not found: %s", cluster),
		map[string]interface{}{"cluster": cluster})
}
func Conflict(c *gin.Context, message string) {
	Error(c, http.StatusConflict, ErrAlreadyExists, message)
}
func InternalError(c *gin.Context, err error) {
	corelog.Error(err, "internal error")
	Error(c, http.StatusInternalServerError, ErrInternal, err.Error())
}
func DatabaseError(c *gin.Context, err error) {
	corelog.Error(err, "database error")
	Error(c, http.StatusInternalServerError, ErrDatabase, err.Error())
}
func K8sError(c *gin.Context, message string) {
	Error(c, http.StatusInternalServerError, ErrKubernetesApi, message)
}
