package provider

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"sync"

	"k8s.io/client-go/dynamic"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
	"k8s.io/client-go/tools/clientcmd"
)

type Clients struct {
	Typed   kubernetes.Interface
	Dynamic dynamic.Interface
	Config  *rest.Config
}

type ConfigResolver interface {
	Resolve(cluster string) (*rest.Config, error)
}

type ClusterResolver interface {
	ListClusters() ([]string, error)
}

type ClientFactory interface {
	NewTyped(cfg *rest.Config) (kubernetes.Interface, error)
	NewDynamic(cfg *rest.Config) (dynamic.Interface, error)
}

type ContextProvider struct {
	resolver ConfigResolver
	factory  ClientFactory
}

func NewContextProvider(kubeconfigPath string, useInCluster bool) *ContextProvider {
	return NewContextProviderWithDeps(
		&kubeConfigResolver{path: kubeconfigPath, inCluster: useInCluster},
		&defaultClientFactory{},
	)
}

func NewContextProviderWithDeps(resolver ConfigResolver, factory ClientFactory) *ContextProvider {
	return &ContextProvider{resolver: resolver, factory: factory}
}

type CachedContextProvider struct {
	base  *ContextProvider
	mu    sync.RWMutex
	cache map[string]Clients
}

func NewCachedContextProvider(kubeconfigPath string, useInCluster bool) *CachedContextProvider {
	return NewCachedContextProviderWithDeps(
		&kubeConfigResolver{path: kubeconfigPath, inCluster: useInCluster},
		&defaultClientFactory{},
	)
}

func NewCachedContextProviderWithDeps(resolver ConfigResolver, factory ClientFactory) *CachedContextProvider {
	return &CachedContextProvider{
		base:  NewContextProviderWithDeps(resolver, factory),
		cache: make(map[string]Clients),
	}
}

func (p *ContextProvider) Get(_ context.Context, cluster string) (Clients, error) {
	cfg, err := p.resolver.Resolve(cluster)
	if err != nil {
		return Clients{}, err
	}
	typed, err := p.factory.NewTyped(cfg)
	if err != nil {
		return Clients{}, fmt.Errorf("create typed kubernetes client: %w", err)
	}
	dyn, err := p.factory.NewDynamic(cfg)
	if err != nil {
		return Clients{}, fmt.Errorf("create dynamic kubernetes client: %w", err)
	}
	return Clients{Typed: typed, Dynamic: dyn, Config: cfg}, nil
}

func (p *CachedContextProvider) Get(ctx context.Context, cluster string) (Clients, error) {
	p.mu.RLock()
	clients, ok := p.cache[cluster]
	p.mu.RUnlock()
	if ok {
		return clients, nil
	}

	p.mu.Lock()
	defer p.mu.Unlock()

	clients, ok = p.cache[cluster]
	if ok {
		return clients, nil
	}

	created, err := p.base.Get(ctx, cluster)
	if err != nil {
		return Clients{}, err
	}
	p.cache[cluster] = created
	return created, nil
}

func (p *CachedContextProvider) Warmup(ctx context.Context, clusters []string) error {
	var errs []error
	for _, cluster := range clusters {
		if _, err := p.Get(ctx, cluster); err != nil {
			errs = append(errs, fmt.Errorf("warmup cluster %q: %w", cluster, err))
		}
	}
	if len(errs) == 0 {
		return nil
	}
	return errors.Join(errs...)
}

func (p *CachedContextProvider) WarmupAll(ctx context.Context) error {
	lister, ok := p.base.resolver.(ClusterResolver)
	if !ok {
		return fmt.Errorf("resolver does not support cluster listing")
	}
	clusters, err := lister.ListClusters()
	if err != nil {
		return fmt.Errorf("list clusters: %w", err)
	}
	return p.Warmup(ctx, clusters)
}

type kubeConfigResolver struct {
	path      string
	inCluster bool
}

func (r *kubeConfigResolver) Resolve(cluster string) (*rest.Config, error) {
	if r.inCluster {
		return rest.InClusterConfig()
	}
	loading := clientcmd.NewDefaultClientConfigLoadingRules()
	if r.path != "" {
		loading.ExplicitPath = r.path
	}
	overrides := &clientcmd.ConfigOverrides{CurrentContext: cluster}
	cfg, err := clientcmd.NewNonInteractiveDeferredLoadingClientConfig(loading, overrides).ClientConfig()
	if err != nil {
		return nil, fmt.Errorf("load kubernetes config for cluster %q: %w", cluster, err)
	}
	return cfg, nil
}

func (r *kubeConfigResolver) ListClusters() ([]string, error) {
	if r.inCluster {
		return []string{}, nil
	}
	loading := clientcmd.NewDefaultClientConfigLoadingRules()
	if r.path != "" {
		loading.ExplicitPath = r.path
	}
	cfg, err := loading.Load()
	if err != nil {
		return nil, fmt.Errorf("load kubeconfig contexts: %w", err)
	}
	clusters := make([]string, 0, len(cfg.Contexts))
	for name := range cfg.Contexts {
		clusters = append(clusters, name)
	}
	sort.Strings(clusters)
	return clusters, nil
}

type defaultClientFactory struct{}

func (f *defaultClientFactory) NewTyped(cfg *rest.Config) (kubernetes.Interface, error) {
	return kubernetes.NewForConfig(cfg)
}

func (f *defaultClientFactory) NewDynamic(cfg *rest.Config) (dynamic.Interface, error) {
	return dynamic.NewForConfig(cfg)
}
