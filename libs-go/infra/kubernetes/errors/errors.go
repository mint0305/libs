package errors

import (
	stdErrors "errors"
	"fmt"
	"strings"

	apierrors "k8s.io/apimachinery/pkg/api/errors"
)

var (
	ErrClusterNotFound = stdErrors.New("cluster not found")
	ErrUnauthorized    = stdErrors.New("kubernetes unauthorized")
	ErrConflict        = stdErrors.New("resource conflict")
	ErrNotFound        = stdErrors.New("resource not found")
	ErrTransient       = stdErrors.New("transient kubernetes error")
)

func Map(err error) error {
	if err == nil {
		return nil
	}

	msg := strings.ToLower(err.Error())
	if strings.Contains(msg, "context") && strings.Contains(msg, "not found") {
		return fmt.Errorf("%w: %v", ErrClusterNotFound, err)
	}

	switch {
	case apierrors.IsNotFound(err):
		return fmt.Errorf("%w: %v", ErrNotFound, err)
	case apierrors.IsUnauthorized(err) || apierrors.IsForbidden(err):
		return fmt.Errorf("%w: %v", ErrUnauthorized, err)
	case apierrors.IsConflict(err):
		return fmt.Errorf("%w: %v", ErrConflict, err)
	case apierrors.IsTimeout(err) || apierrors.IsServerTimeout(err) || apierrors.IsTooManyRequests(err) || apierrors.IsServiceUnavailable(err):
		return fmt.Errorf("%w: %v", ErrTransient, err)
	default:
		return err
	}
}
