package provider

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"testing"

	"k8s.io/apimachinery/pkg/runtime"
	"k8s.io/client-go/dynamic"
	dynamicfake "k8s.io/client-go/dynamic/fake"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/kubernetes/fake"
	"k8s.io/client-go/rest"
)

type fakeConfigResolver struct {
	cfg        *rest.Config
	err        error
	gotCluster string
}

func (r *fakeConfigResolver) Resolve(cluster string) (*rest.Config, error) {
	r.gotCluster = cluster
	if r.err != nil {
		return nil, r.err
	}
	return r.cfg, nil
}

type fakeClientFactory struct {
	typed   kubernetes.Interface
	dynamic dynamic.Interface
}

func (f *fakeClientFactory) NewTyped(_ *rest.Config) (kubernetes.Interface, error) {
	return f.typed, nil
}
func (f *fakeClientFactory) NewDynamic(_ *rest.Config) (dynamic.Interface, error) {
	return f.dynamic, nil
}

type countingResolver struct {
	mu    sync.Mutex
	calls map[string]int
}

func (r *countingResolver) Resolve(cluster string) (*rest.Config, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.calls == nil {
		r.calls = map[string]int{}
	}
	r.calls[cluster]++
	return &rest.Config{Host: fmt.Sprintf("https://%s.example", cluster)}, nil
}

func (r *countingResolver) ListClusters() ([]string, error) {
	return []string{"k8s01", "k8s02"}, nil
}

func (r *countingResolver) callCount(cluster string) int {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.calls[cluster]
}

type countingClientFactory struct {
	mu           sync.Mutex
	typedCalls   int
	dynamicCalls int
}

func (f *countingClientFactory) NewTyped(_ *rest.Config) (kubernetes.Interface, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.typedCalls++
	return fake.NewSimpleClientset(), nil
}

func (f *countingClientFactory) NewDynamic(_ *rest.Config) (dynamic.Interface, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.dynamicCalls++
	return dynamicfake.NewSimpleDynamicClient(runtime.NewScheme()), nil
}

func (f *countingClientFactory) callCounts() (int, int) {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.typedCalls, f.dynamicCalls
}

func TestContextProviderGet_ByClusterName_ReturnsTypedAndDynamicClients(t *testing.T) {
	t.Parallel()

	resolver := &fakeConfigResolver{cfg: &rest.Config{Host: "https://k8s.example"}}
	factory := &fakeClientFactory{typed: fake.NewSimpleClientset(), dynamic: dynamicfake.NewSimpleDynamicClient(runtime.NewScheme())}

	p := NewContextProviderWithDeps(resolver, factory)
	clients, err := p.Get(context.Background(), "k8s01")
	if err != nil {
		t.Fatalf("Get() error = %v", err)
	}
	if resolver.gotCluster != "k8s01" {
		t.Fatalf("resolved cluster = %q, want %q", resolver.gotCluster, "k8s01")
	}
	if clients.Typed == nil || clients.Dynamic == nil || clients.Config == nil {
		t.Fatal("clients not fully initialized")
	}
}

func TestContextProviderGet_PropagatesResolverError(t *testing.T) {
	t.Parallel()

	wantErr := errors.New("cluster not found")
	resolver := &fakeConfigResolver{err: wantErr}
	factory := &fakeClientFactory{typed: fake.NewSimpleClientset(), dynamic: dynamicfake.NewSimpleDynamicClient(runtime.NewScheme())}

	p := NewContextProviderWithDeps(resolver, factory)
	_, err := p.Get(context.Background(), "missing")
	if err == nil {
		t.Fatal("Get() expected error, got nil")
	}
	if !errors.Is(err, wantErr) {
		t.Fatalf("Get() error = %v, want %v", err, wantErr)
	}
}

func TestCachedContextProviderGet_CachesClientsByCluster(t *testing.T) {
	t.Parallel()

	resolver := &countingResolver{}
	factory := &countingClientFactory{}
	p := NewCachedContextProviderWithDeps(resolver, factory)

	first, err := p.Get(context.Background(), "k8s01")
	if err != nil {
		t.Fatalf("first Get() error = %v", err)
	}
	second, err := p.Get(context.Background(), "k8s01")
	if err != nil {
		t.Fatalf("second Get() error = %v", err)
	}
	third, err := p.Get(context.Background(), "k8s02")
	if err != nil {
		t.Fatalf("third Get() error = %v", err)
	}

	if first.Typed == nil || first.Dynamic == nil || first.Config == nil {
		t.Fatal("first clients not fully initialized")
	}
	if second.Typed == nil || second.Dynamic == nil || second.Config == nil {
		t.Fatal("second clients not fully initialized")
	}
	if third.Typed == nil || third.Dynamic == nil || third.Config == nil {
		t.Fatal("third clients not fully initialized")
	}
	if first.Typed != second.Typed || first.Dynamic != second.Dynamic || first.Config != second.Config {
		t.Fatal("expected same clients for repeated cluster, got different instances")
	}

	if got := resolver.callCount("k8s01"); got != 1 {
		t.Fatalf("resolver calls for k8s01 = %d, want 1", got)
	}
	if got := resolver.callCount("k8s02"); got != 1 {
		t.Fatalf("resolver calls for k8s02 = %d, want 1", got)
	}
	typedCalls, dynamicCalls := factory.callCounts()
	if typedCalls != 2 || dynamicCalls != 2 {
		t.Fatalf("factory calls typed=%d dynamic=%d, want 2/2", typedCalls, dynamicCalls)
	}
}

type resolveOnlyResolver struct{}

func (r *resolveOnlyResolver) Resolve(cluster string) (*rest.Config, error) {
	return &rest.Config{Host: fmt.Sprintf("https://%s.example", cluster)}, nil
}

func TestCachedContextProviderWarmupAll_UsesResolverClusters(t *testing.T) {
	t.Parallel()

	resolver := &countingResolver{}
	factory := &countingClientFactory{}
	p := NewCachedContextProviderWithDeps(resolver, factory)

	if err := p.WarmupAll(context.Background()); err != nil {
		t.Fatalf("WarmupAll() error = %v", err)
	}
	if got := resolver.callCount("k8s01"); got != 1 {
		t.Fatalf("resolver calls for k8s01 = %d, want 1", got)
	}
	if got := resolver.callCount("k8s02"); got != 1 {
		t.Fatalf("resolver calls for k8s02 = %d, want 1", got)
	}
	typedCalls, dynamicCalls := factory.callCounts()
	if typedCalls != 2 || dynamicCalls != 2 {
		t.Fatalf("factory calls typed=%d dynamic=%d, want 2/2", typedCalls, dynamicCalls)
	}
}

func TestCachedContextProviderWarmupAll_ResolverWithoutListing_ReturnsError(t *testing.T) {
	t.Parallel()

	p := NewCachedContextProviderWithDeps(&resolveOnlyResolver{}, &countingClientFactory{})
	if err := p.WarmupAll(context.Background()); err == nil {
		t.Fatal("WarmupAll() expected error, got nil")
	}
}
