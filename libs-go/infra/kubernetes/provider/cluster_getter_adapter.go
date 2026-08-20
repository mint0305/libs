package provider

import (
	"context"
	"fmt"

	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
)

type ClusterGetterWithConfig interface {
	GetCluster(cluster string) (*kubernetes.Clientset, *rest.Config, error)
}

func NewProviderFromClusterGetter(getter ClusterGetterWithConfig) *clusterGetterAdapter {
	return &clusterGetterAdapter{getter: getter}
}

type clusterGetterAdapter struct {
	getter ClusterGetterWithConfig
}

func (a *clusterGetterAdapter) Get(_ context.Context, cluster string) (Clients, error) {
	client, cfg, err := a.getter.GetCluster(cluster)
	if err != nil {
		return Clients{}, fmt.Errorf("get cluster %s: %w", cluster, err)
	}
	return Clients{
		Typed:   client,
		Dynamic: nil,
		Config:  cfg,
	}, nil
}

func NewProviderFromClientsetGetter(getter func(cluster string) (*kubernetes.Clientset, error)) *clientsetGetterAdapter {
	return &clientsetGetterAdapter{getter: getter}
}

type clientsetGetterAdapter struct {
	getter func(cluster string) (*kubernetes.Clientset, error)
}

func (a *clientsetGetterAdapter) Get(_ context.Context, cluster string) (Clients, error) {
	client, err := a.getter(cluster)
	if err != nil {
		return Clients{}, fmt.Errorf("get cluster %s: %w", cluster, err)
	}
	return Clients{
		Typed:   client,
		Dynamic: nil,
		Config:  nil,
	}, nil
}
