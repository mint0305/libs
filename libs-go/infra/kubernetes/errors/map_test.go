package errors

import (
	stdErrors "errors"
	"testing"

	apierrors "k8s.io/apimachinery/pkg/api/errors"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/runtime/schema"
)

func TestMap_MapsNotFound(t *testing.T) {
	t.Parallel()
	err := apierrors.NewNotFound(schema.GroupResource{Group: "apps", Resource: "deployments"}, "demo")
	if mapped := Map(err); !stdErrors.Is(mapped, ErrNotFound) {
		t.Fatalf("Map(notFound) = %v, want ErrNotFound", mapped)
	}
}

func TestMap_MapsUnauthorized(t *testing.T) {
	t.Parallel()
	err := apierrors.NewUnauthorized("unauthorized")
	if mapped := Map(err); !stdErrors.Is(mapped, ErrUnauthorized) {
		t.Fatalf("Map(unauthorized) = %v, want ErrUnauthorized", mapped)
	}
}

func TestMap_MapsConflict(t *testing.T) {
	t.Parallel()
	err := apierrors.NewConflict(schema.GroupResource{Group: "apps", Resource: "deployments"}, "demo", stdErrors.New("rv conflict"))
	if mapped := Map(err); !stdErrors.Is(mapped, ErrConflict) {
		t.Fatalf("Map(conflict) = %v, want ErrConflict", mapped)
	}
}

func TestMap_MapsTransient(t *testing.T) {
	t.Parallel()
	err := apierrors.NewTooManyRequests("rate limited", 2)
	if mapped := Map(err); !stdErrors.Is(mapped, ErrTransient) {
		t.Fatalf("Map(tooManyRequests) = %v, want ErrTransient", mapped)
	}
}

func TestMap_PreservesOriginalErrorWhenUnknown(t *testing.T) {
	t.Parallel()
	want := stdErrors.New("some unknown error")
	if mapped := Map(want); !stdErrors.Is(mapped, want) {
		t.Fatalf("Map(unknown) should preserve original error, got: %v", mapped)
	}
}

func TestMap_MapsClusterConfigNotFound(t *testing.T) {
	t.Parallel()
	err := apierrors.NewUnauthorized("invalid configuration: context was not found")
	if mapped := Map(err); !stdErrors.Is(mapped, ErrClusterNotFound) {
		t.Fatalf("Map(cluster config missing) = %v, want ErrClusterNotFound", mapped)
	}
}

func TestMap_HandlesStatusErrorWithoutPanic(t *testing.T) {
	t.Parallel()
	err := &apierrors.StatusError{ErrStatus: metav1.Status{Reason: metav1.StatusReasonUnknown, Message: "boom"}}
	if mapped := Map(err); mapped == nil {
		t.Fatal("Map(statusError) returned nil")
	}
}
