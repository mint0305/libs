package web

import (
	"testing"
)

func TestNewResponse(t *testing.T) {
	items := []string{"a", "b"}
	r := NewResponse(items, 100)
	if len(r.Content.([]string)) != 2 {
		t.Fatalf("expected Content len 2, got %d", len(r.Content.([]string)))
	}
	if r.TotalElements != 100 {
		t.Fatalf("expected TotalElements 100, got %d", r.TotalElements)
	}
}
