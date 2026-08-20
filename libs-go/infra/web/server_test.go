package web

import (
	"testing"
)

func TestNewEngin(t *testing.T) {
	s := NewEngin(8080)
	if s == nil {
		t.Fatal("NewEngin should return non-nil")
	}
	if s.Engine == nil {
		t.Fatal("Engine should be non-nil")
	}
	if s.Port != 8080 {
		t.Fatalf("expected port 8080, got %d", s.Port)
	}
}
