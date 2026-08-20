package web

import (
	"testing"
)

func TestAddrFromPort(t *testing.T) {
	if got := AddrFromPort(8080); got != ":8080" {
		t.Fatalf("expected :8080, got %s", got)
	}
}

func TestAddrFromEnvOrDefault_UsesEnv(t *testing.T) {
	t.Setenv("SERVER_PORT", "9090")
	if got := AddrFromEnvOrDefault("SERVER_PORT", 8080); got != ":9090" {
		t.Fatalf("expected :9090, got %s", got)
	}
}

func TestAddrFromEnvOrDefault_UsesDefault(t *testing.T) {
	t.Setenv("SERVER_PORT", "")
	if got := AddrFromEnvOrDefault("SERVER_PORT", 8080); got != ":8080" {
		t.Fatalf("expected :8080, got %s", got)
	}
}
