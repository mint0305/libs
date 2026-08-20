package bootstrap

import (
	"context"
	"encoding/base64"
	"fmt"
	"net/http"
	"sort"
	"strings"

	infraconfig "common.libs/config"
	"common.libs/kubernetes/provider"

	"k8s.io/client-go/dynamic"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
)

type ClusterConfig struct {
	Name                  string
	Server                string
	CAData                string
	AdminSAToken          string
	InsecureSkipTLSVerify bool
}

func NewCachedProvider(clusterConfigs []ClusterConfig) (*provider.CachedContextProvider, error) {
	resolver, err := NewConfigResolver(clusterConfigs)
	if err != nil {
		return nil, err
	}
	return provider.NewCachedContextProviderWithDeps(resolver, &defaultClientFactory{}), nil
}

func NewCachedProviderWithConfigMap(clusterConfigs []ClusterConfig) (*provider.CachedContextProvider, map[string]*rest.Config, error) {
	resolver, err := NewConfigResolver(clusterConfigs)
	if err != nil {
		return nil, nil, err
	}
	p := provider.NewCachedContextProviderWithDeps(resolver, &defaultClientFactory{})
	return p, resolver.ConfigByCluster(), nil
}

func WarmupAll(ctx context.Context, clusterConfigs []ClusterConfig) (*provider.CachedContextProvider, error) {
	p, err := NewCachedProvider(clusterConfigs)
	if err != nil {
		return nil, err
	}
	if err := p.WarmupAll(ctx); err != nil {
		return nil, err
	}
	return p, nil
}

func WarmupAllWithConfigMap(ctx context.Context, clusterConfigs []ClusterConfig) (*provider.CachedContextProvider, map[string]*rest.Config, error) {
	p, configMap, err := NewCachedProviderWithConfigMap(clusterConfigs)
	if err != nil {
		return nil, nil, err
	}
	if err := p.WarmupAll(ctx); err != nil {
		return nil, nil, err
	}
	return p, configMap, nil
}

type ConfigResolver struct {
	configs map[string]*rest.Config
	names   []string
}

func NewConfigResolver(clusterConfigs []ClusterConfig) (*ConfigResolver, error) {
	if len(clusterConfigs) == 0 {
		return nil, fmt.Errorf("kubernetes clusters configuration is empty")
	}
	configs := make(map[string]*rest.Config, len(clusterConfigs))
	names := make([]string, 0, len(clusterConfigs))
	for _, cluster := range clusterConfigs {
		if strings.TrimSpace(cluster.Name) == "" {
			return nil, fmt.Errorf("kubernetes cluster name is required")
		}
		if strings.TrimSpace(cluster.Server) == "" {
			return nil, fmt.Errorf("cluster %q server is required", cluster.Name)
		}
		if strings.TrimSpace(cluster.AdminSAToken) == "" {
			return nil, fmt.Errorf("cluster %q admin_sa_token is required", cluster.Name)
		}
		if !cluster.InsecureSkipTLSVerify && strings.TrimSpace(cluster.CAData) == "" {
			return nil, fmt.Errorf("cluster %q ca_data is required when insecure skip tls verify is false", cluster.Name)
		}
		caData, err := DecodeCAData(cluster.CAData)
		if err != nil {
			return nil, fmt.Errorf("decode ca_data for cluster %q: %w", cluster.Name, err)
		}
		cfg := &rest.Config{
			Host:        cluster.Server,
			BearerToken: cluster.AdminSAToken,
			TLSClientConfig: rest.TLSClientConfig{
				CAData:   caData,
				Insecure: cluster.InsecureSkipTLSVerify,
			},
		}
		cfg.Wrap(func(rt http.RoundTripper) http.RoundTripper {
			if transport, ok := rt.(*http.Transport); ok {
				transport.Proxy = nil
			}
			return rt
		})
		configs[cluster.Name] = cfg
		names = append(names, cluster.Name)
	}
	sort.Strings(names)
	return &ConfigResolver{configs: configs, names: names}, nil
}

func (r *ConfigResolver) Resolve(cluster string) (*rest.Config, error) {
	cfg, ok := r.configs[cluster]
	if !ok {
		return nil, fmt.Errorf("cluster not found: %s", cluster)
	}
	return cfg, nil
}

func (r *ConfigResolver) ListClusters() ([]string, error) {
	out := make([]string, len(r.names))
	copy(out, r.names)
	return out, nil
}

func (r *ConfigResolver) ConfigByCluster() map[string]*rest.Config {
	out := make(map[string]*rest.Config, len(r.configs))
	for k, v := range r.configs {
		out[k] = v
	}
	return out
}

func DecodeCAData(in string) ([]byte, error) {
	trimmed := strings.TrimSpace(in)
	if trimmed == "" {
		return nil, nil
	}
	if strings.Contains(trimmed, "-----BEGIN CERTIFICATE-----") {
		return []byte(trimmed), nil
	}
	return base64.StdEncoding.DecodeString(trimmed)
}

type RawClusterConfig struct {
	Name                  string `yaml:"name"`
	Server                string `yaml:"server"`
	CAData                string `yaml:"ca_data"`
	AdminSAToken          string `yaml:"admin_sa_token"`
	InsecureSkipTLSVerify bool   `yaml:"insecure_skip_tls_verify"`
}

func LoadClusters(env *infraconfig.Environment) ([]ClusterConfig, error) {
	var raw []RawClusterConfig
	if err := env.Bind("kubernetes.clusters", &raw); err != nil {
		return nil, fmt.Errorf("kubernetes.clusters: %w", err)
	}

	clusters := make([]ClusterConfig, 0, len(raw))
	for _, item := range raw {
		clusters = append(clusters, ClusterConfig{
			Name:                  strings.TrimSpace(item.Name),
			Server:                strings.TrimSpace(item.Server),
			CAData:                strings.TrimSpace(item.CAData),
			AdminSAToken:          strings.TrimSpace(item.AdminSAToken),
			InsecureSkipTLSVerify: item.InsecureSkipTLSVerify,
		})
	}

	if err := validateClusters(clusters); err != nil {
		return nil, err
	}
	return clusters, nil
}

func validateClusters(clusters []ClusterConfig) error {
	if len(clusters) == 0 {
		return fmt.Errorf("kubernetes.clusters is required")
	}
	for i, c := range clusters {
		if c.Name == "" {
			return fmt.Errorf("kubernetes.clusters[%d].name is required", i)
		}
		if c.Server == "" {
			return fmt.Errorf("kubernetes.clusters[%d].server is required", i)
		}
		if c.AdminSAToken == "" {
			return fmt.Errorf("kubernetes.clusters[%d].admin_sa_token is required", i)
		}
		if !c.InsecureSkipTLSVerify && c.CAData == "" {
			return fmt.Errorf("kubernetes.clusters[%d].ca_data is required when insecure_skip_tls_verify=false", i)
		}
	}
	return nil
}

type defaultClientFactory struct{}

func (f *defaultClientFactory) NewTyped(cfg *rest.Config) (kubernetes.Interface, error) {
	return kubernetes.NewForConfig(cfg)
}

func (f *defaultClientFactory) NewDynamic(cfg *rest.Config) (dynamic.Interface, error) {
	return dynamic.NewForConfig(cfg)
}
