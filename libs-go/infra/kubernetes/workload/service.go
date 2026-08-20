package workload

import (
	"context"
	"fmt"
	"time"

	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"

	coreerrors "common.libs/kubernetes/errors"
	coreprovider "common.libs/kubernetes/provider"
)

type ClusterProvider interface {
	Get(ctx context.Context, cluster string) (coreprovider.Clients, error)
}

type Service struct {
	clusters ClusterProvider
}

func NewService(clusters ClusterProvider) *Service { return &Service{clusters: clusters} }

func (s *Service) UpdateImage(ctx context.Context, in UpdateImageInput) error {
	if in.Kind != KindDeployment && in.Kind != KindStatefulSet {
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}
	switch in.Kind {
	case KindDeployment:
		dep, err := clients.Typed.AppsV1().Deployments(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		if !setContainerImage(&dep.Spec.Template.Spec.Containers, in.ContainerName, in.Image) {
			return fmt.Errorf("container %q not found in deployment %s/%s", in.ContainerName, in.Namespace, in.Name)
		}
		_, err = clients.Typed.AppsV1().Deployments(in.Namespace).Update(ctx, dep, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindStatefulSet:
		sts, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		if !setContainerImage(&sts.Spec.Template.Spec.Containers, in.ContainerName, in.Image) {
			return fmt.Errorf("container %q not found in statefulset %s/%s", in.ContainerName, in.Namespace, in.Name)
		}
		_, err = clients.Typed.AppsV1().StatefulSets(in.Namespace).Update(ctx, sts, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	default:
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
}

func (s *Service) Restart(ctx context.Context, in RestartInput) error {
	if in.Kind != KindDeployment && in.Kind != KindStatefulSet {
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}
	restartedAt := in.RequestedAt
	if restartedAt.IsZero() {
		restartedAt = time.Now().UTC()
	}
	value := restartedAt.Format(time.RFC3339)
	switch in.Kind {
	case KindDeployment:
		dep, err := clients.Typed.AppsV1().Deployments(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		if dep.Spec.Template.Annotations == nil {
			dep.Spec.Template.Annotations = map[string]string{}
		}
		dep.Spec.Template.Annotations["kubectl.kubernetes.io/restartedAt"] = value
		_, err = clients.Typed.AppsV1().Deployments(in.Namespace).Update(ctx, dep, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindStatefulSet:
		sts, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		if sts.Spec.Template.Annotations == nil {
			sts.Spec.Template.Annotations = map[string]string{}
		}
		sts.Spec.Template.Annotations["kubectl.kubernetes.io/restartedAt"] = value
		_, err = clients.Typed.AppsV1().StatefulSets(in.Namespace).Update(ctx, sts, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	default:
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
}

func (s *Service) Scale(ctx context.Context, in ScaleInput) error {
	if in.Kind != KindDeployment && in.Kind != KindStatefulSet {
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
	clients, err := s.clusters.Get(ctx, in.Cluster)
	if err != nil {
		return coreerrors.Map(err)
	}
	switch in.Kind {
	case KindDeployment:
		dep, err := clients.Typed.AppsV1().Deployments(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		dep.Spec.Replicas = &in.Replicas
		_, err = clients.Typed.AppsV1().Deployments(in.Namespace).Update(ctx, dep, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	case KindStatefulSet:
		sts, err := clients.Typed.AppsV1().StatefulSets(in.Namespace).Get(ctx, in.Name, metav1.GetOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		sts.Spec.Replicas = &in.Replicas
		_, err = clients.Typed.AppsV1().StatefulSets(in.Namespace).Update(ctx, sts, metav1.UpdateOptions{})
		if err != nil {
			return coreerrors.Map(err)
		}
		return nil
	default:
		return fmt.Errorf("unsupported workload kind: %s", in.Kind)
	}
}

func setContainerImage(containers *[]corev1.Container, containerName, image string) bool {
	for i := range *containers {
		if (*containers)[i].Name == containerName {
			(*containers)[i].Image = image
			return true
		}
	}
	return false
}
