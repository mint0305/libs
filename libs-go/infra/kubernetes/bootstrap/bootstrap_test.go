package bootstrap

import (
	"context"
	"testing"
)

func TestNewConfigResolver_ValidConfig(t *testing.T) {
	resolver, err := NewConfigResolver([]ClusterConfig{
		{
			Name:                  "k8s01",
			Server:                "https://k8s01.example:6443",
			CAData:                "LS0tLS1CRUdJTiBDRVJUSUZJQ0FURS0tLS0t",
			AdminSAToken:          "token",
			InsecureSkipTLSVerify: false,
		},
	})
	if err != nil {
		t.Fatalf("NewConfigResolver() error = %v", err)
	}
	cfg, err := resolver.Resolve("k8s01")
	if err != nil {
		t.Fatalf("Resolve() error = %v", err)
	}
	if cfg == nil || cfg.Host != "https://k8s01.example:6443" {
		t.Fatalf("unexpected cfg: %#v", cfg)
	}
}

func TestNewConfigResolver_MissingToken_ReturnsError(t *testing.T) {
	_, err := NewConfigResolver([]ClusterConfig{
		{
			Name:                  "k8s01",
			Server:                "https://k8s01.example:6443",
			InsecureSkipTLSVerify: true,
		},
	})
	if err == nil {
		t.Fatal("expected error for missing admin_sa_token")
	}
}

func TestWarmupAll_ValidConfig(t *testing.T) {
	p, err := WarmupAll(context.Background(), []ClusterConfig{
		{
			Name:                  "k8s01",
			Server:                "https://k8s01.example:6443",
			AdminSAToken:          "token",
			InsecureSkipTLSVerify: true,
		},
	})
	if err != nil {
		t.Fatalf("WarmupAll() error = %v", err)
	}
	if p == nil {
		t.Fatal("WarmupAll() returned nil provider")
	}
}

func TestWarmupAllWithConfigMap_ValidConfig(t *testing.T) {
	p, cfgMap, err := WarmupAllWithConfigMap(context.Background(), []ClusterConfig{
		{
			Name:                  "k8s01",
			Server:                "https://k8s01.example:6443",
			AdminSAToken:          "token",
			InsecureSkipTLSVerify: true,
		},
	})
	if err != nil {
		t.Fatalf("WarmupAllWithConfigMap() error = %v", err)
	}
	if p == nil {
		t.Fatal("WarmupAllWithConfigMap() returned nil provider")
	}
	if len(cfgMap) != 1 || cfgMap["k8s01"] == nil {
		t.Fatalf("unexpected config map: %#v", cfgMap)
	}
}
