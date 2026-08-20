package resource

import (
	"context"
	"fmt"

	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/apis/meta/v1/unstructured"

	coreerrors "common.libs/kubernetes/errors"
	coreprovider "common.libs/kubernetes/provider"
)

type ClusterProvider interface {
	Get(ctx context.Context, cluster string) (coreprovider.Clients, error)
}

type Service struct{ clusters ClusterProvider }

func NewService(clusters ClusterProvider) *Service { return &Service{clusters: clusters} }

func (s *Service) GetTyped(ctx context.Context, in GetTypedInput) (any, error) {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	switch in.Kind {
	case KindDeployment:
		item, err := clients.Typed.AppsV1().Deployments(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindStatefulSet:
		item, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindPod:
		item, err := clients.Typed.CoreV1().Pods(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindService:
		item, err := clients.Typed.CoreV1().Services(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	default:
		return nil, fmt.Errorf("unsupported typed kind: %s", in.Kind)
	}
}

func (s *Service) ListTyped(ctx context.Context, in ListTypedInput) (any, error) {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	switch in.Kind {
	case KindDeployment:
		item, err := clients.Typed.AppsV1().Deployments(in.Namespace).List(ctx, metav1.ListOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindStatefulSet:
		item, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).List(ctx, metav1.ListOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindPod:
		item, err := clients.Typed.CoreV1().Pods(in.Namespace).List(ctx, metav1.ListOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	case KindService:
		item, err := clients.Typed.CoreV1().Services(in.Namespace).List(ctx, metav1.ListOptions{})
		if err != nil {
			return nil, coreerrors.Map(err)
		}
		return item, nil
	default:
		return nil, fmt.Errorf("unsupported typed kind: %s", in.Kind)
	}
}

func (s *Service) PatchTyped(ctx context.Context, in PatchTypedInput) error {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}
	switch in.Kind {
	case KindDeployment:
		_, err = clients.Typed.AppsV1().Deployments(in.Namespace).Patch(ctx, in.Name, in.PatchType, in.Patch, metav1.PatchOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindStatefulSet:
		_, err = clients.Typed.AppsV1().StatefulSets(in.Namespace).Patch(ctx, in.Name, in.PatchType, in.Patch, metav1.PatchOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindPod:
		_, err = clients.Typed.CoreV1().Pods(in.Namespace).Patch(ctx, in.Name, in.PatchType, in.Patch, metav1.PatchOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindService:
		_, err = clients.Typed.CoreV1().Services(in.Namespace).Patch(ctx, in.Name, in.PatchType, in.Patch, metav1.PatchOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	default:
		return fmt.Errorf("unsupported typed kind: %s", in.Kind)
	}
}

func (s *Service) GetDynamic(ctx context.Context, in GetDynamicInput) (*unstructured.Unstructured, error) {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	item, err := clients.Dynamic.Resource(in.GVR).Namespace(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	return item, nil
}

func (s *Service) ListDynamic(ctx context.Context, in ListDynamicInput) (*unstructured.UnstructuredList, error) {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	item, err := clients.Dynamic.Resource(in.GVR).Namespace(in.Namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, coreerrors.Map(err)
	}
	return item, nil
}

func (s *Service) PatchDynamic(ctx context.Context, in PatchDynamicInput) error {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}
	_, err = clients.Dynamic.Resource(in.GVR).Namespace(in.Namespace).Patch(ctx, in.Name, in.PatchType, in.Patch, metav1.PatchOptions{})
	if err != nil {
		return coreerrors.Map(err)
	}
	return nil
}

func (s *Service) UpdateMetadataTyped(ctx context.Context, in UpdateMetadataTypedInput) error {
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}

	switch in.Kind {
	case KindDeployment:
		item, err := clients.Typed.AppsV1().Deployments(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		item.Labels = in.Labels
		item.Annotations = in.Annotations
		_, err = clients.Typed.AppsV1().Deployments(in.Namespace).Update(ctx, item, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindStatefulSet:
		item, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		item.Labels = in.Labels
		item.Annotations = in.Annotations
		_, err = clients.Typed.AppsV1().StatefulSets(in.Namespace).Update(ctx, item, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindPod:
		item, err := clients.Typed.CoreV1().Pods(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		item.Labels = in.Labels
		item.Annotations = in.Annotations
		_, err = clients.Typed.CoreV1().Pods(in.Namespace).Update(ctx, item, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindService:
		item, err := clients.Typed.CoreV1().Services(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		item.Labels = in.Labels
		item.Annotations = in.Annotations
		_, err = clients.Typed.CoreV1().Services(in.Namespace).Update(ctx, item, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	default:
		return fmt.Errorf("unsupported typed kind: %s", in.Kind)
	}
}
