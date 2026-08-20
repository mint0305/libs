package provider

import (
	"context"
	"errors"
	"testing"

	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
)

type fakeClusterGetter struct {
	client *kubernetes.Clientset
	cfg    *rest.Config
	err    error
}

func (f fakeClusterGetter) GetCluster(string) (*kubernetes.Clientset, *rest.Config, error) {
	return f.client, f.cfg, f.err
}

func TestNewProviderFromClusterGetter(t *testing.T) {
	t.Parallel()

	typed := &kubernetes.Clientset{}
	cfg := &rest.Config{Host: "https://k8s.example"}

	provider := NewProviderFromClusterGetter(fakeClusterGetter{
		client: typed,
		cfg:    cfg,
	})

	clients, err := provider.Get(context.Background(), "k8s01")
	if err != nil {
		t.Fatalf("Get() error = %v", err)
	}
	if clients.Typed != typed {
		t.Fatal("typed client mismatch")
	}
	if clients.Config != cfg {
		t.Fatal("config mismatch")
	}
}

func TestNewProviderFromClusterGetter_Error(t *testing.T) {
	t.Parallel()

	wantErr := errors.New("cluster not found")
	provider := NewProviderFromClusterGetter(fakeClusterGetter{err: wantErr})

	_, err := provider.Get(context.Background(), "missing")
	if err == nil {
		t.Fatal("expected error, got nil")
	}
	if !errors.Is(err, wantErr) {
		t.Fatalf("err=%v, want=%v", err, wantErr)
	}
}

func TestNewProviderFromClientsetGetter(t *testing.T) {
	t.Parallel()

	typed := &kubernetes.Clientset{}

	provider := NewProviderFromClientsetGetter(func(string) (*kubernetes.Clientset, error) {
		return typed, nil
	})

	clients, err := provider.Get(context.Background(), "k8s01")
	if err != nil {
		t.Fatalf("Get() error = %v", err)
	}
	if clients.Typed != typed {
		t.Fatal("typed client mismatch")
	}
	if clients.Config != nil {
		t.Fatal("expected nil config for clientset getter adapter")
	}
}
