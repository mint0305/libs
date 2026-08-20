package featureflag

import (
	"context"
	"testing"
)

func TestMemoryProviderReturnsConfiguredValue(t *testing.T) {
	p := NewMemoryProvider(map[string]bool{"dark-mode": true})
	if !p.IsEnabled(context.Background(), "dark-mode", false) {
		t.Fatal("expected dark-mode to be enabled")
	}
}

func TestMemoryProviderReturnsDefaultForUnknown(t *testing.T) {
	p := NewMemoryProvider(map[string]bool{})
	if p.IsEnabled(context.Background(), "unknown", true) != true {
		t.Fatal("expected default true for unknown flag")
	}
}

func TestMemoryProviderSet(t *testing.T) {
	p := NewMemoryProvider(map[string]bool{})
	p.Set("new-flag", true)
	if !p.IsEnabled(context.Background(), "new-flag", false) {
		t.Fatal("expected new-flag to be enabled after Set")
	}
}
