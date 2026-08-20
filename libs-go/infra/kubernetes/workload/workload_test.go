package workload

import (
	"context"
	"testing"
	"time"

	appsv1 "k8s.io/api/apps/v1"
	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/runtime"
	"k8s.io/apimachinery/pkg/runtime/schema"
	dynamicfake "k8s.io/client-go/dynamic/fake"
	"k8s.io/client-go/kubernetes"
	k8sfake "k8s.io/client-go/kubernetes/fake"
	"k8s.io/client-go/rest"

	coreprovider "common.libs/kubernetes/provider"
)

type fakeClusterProvider struct {
	clients coreprovider.Clients
	err     error
}

func (p *fakeClusterProvider) Get(context.Context, string) (coreprovider.Clients, error) {
	return p.clients, p.err
}

func testProviderFromTypedClient(client kubernetes.Interface) *fakeClusterProvider {
	return &fakeClusterProvider{clients: coreprovider.Clients{Typed: client, Dynamic: dynamicfake.NewSimpleDynamicClientWithCustomListKinds(runtime.NewScheme(), map[schema.GroupVersionResource]string{}), Config: &rest.Config{Host: "https://k8s.example"}}}
}

func TestUpdateImage_Deployment_Success(t *testing.T) {
	client := k8sfake.NewSimpleClientset(&appsv1.Deployment{ObjectMeta: metav1.ObjectMeta{Name: "orders", Namespace: "dev"}, Spec: appsv1.DeploymentSpec{Template: corev1.PodTemplateSpec{Spec: corev1.PodSpec{Containers: []corev1.Container{{Name: "orders", Image: "old"}}}}}})
	svc := NewService(testProviderFromTypedClient(client))
	err := svc.UpdateImage(context.Background(), UpdateImageInput{Cluster: "k8s01", Namespace: "dev", Kind: KindDeployment, Name: "orders", ContainerName: "orders", Image: "new-image"})
	if err != nil {
		t.Fatalf("UpdateImage() error = %v", err)
	}
	dep, _ := client.AppsV1().Deployments("dev").Get(context.Background(), "orders", metav1.GetOptions{})
	if dep.Spec.Template.Spec.Containers[0].Image != "new-image" {
		t.Fatalf("image = %q, want new-image", dep.Spec.Template.Spec.Containers[0].Image)
	}
}

func TestUpdateImage_StatefulSet_Success(t *testing.T) {
	client := k8sfake.NewSimpleClientset(&appsv1.StatefulSet{ObjectMeta: metav1.ObjectMeta{Name: "mysql", Namespace: "prod"}, Spec: appsv1.StatefulSetSpec{Template: corev1.PodTemplateSpec{Spec: corev1.PodSpec{Containers: []corev1.Container{{Name: "db", Image: "old"}}}}}})
	svc := NewService(testProviderFromTypedClient(client))
	err := svc.UpdateImage(context.Background(), UpdateImageInput{Cluster: "k8s01", Namespace: "prod", Kind: KindStatefulSet, Name: "mysql", ContainerName: "db", Image: "new-db"})
	if err != nil {
		t.Fatalf("UpdateImage() error = %v", err)
	}
	sts, _ := client.AppsV1().StatefulSets("prod").Get(context.Background(), "mysql", metav1.GetOptions{})
	if sts.Spec.Template.Spec.Containers[0].Image != "new-db" {
		t.Fatalf("image = %q, want new-db", sts.Spec.Template.Spec.Containers[0].Image)
	}
}

func TestRestartAndScale(t *testing.T) {
	rep := int32(1)
	client := k8sfake.NewSimpleClientset(
		&appsv1.Deployment{ObjectMeta: metav1.ObjectMeta{Name: "orders", Namespace: "dev"}, Spec: appsv1.DeploymentSpec{Template: corev1.PodTemplateSpec{ObjectMeta: metav1.ObjectMeta{Annotations: map[string]string{}}, Spec: corev1.PodSpec{Containers: []corev1.Container{{Name: "orders", Image: "old"}}}}}},
		&appsv1.StatefulSet{ObjectMeta: metav1.ObjectMeta{Name: "mysql", Namespace: "prod"}, Spec: appsv1.StatefulSetSpec{Replicas: &rep, Template: corev1.PodTemplateSpec{Spec: corev1.PodSpec{Containers: []corev1.Container{{Name: "db", Image: "old"}}}}}},
	)
	svc := NewService(testProviderFromTypedClient(client))
	if err := svc.Restart(context.Background(), RestartInput{Cluster: "k8s01", Namespace: "dev", Kind: KindDeployment, Name: "orders", RequestedAt: time.Date(2026, 3, 20, 0, 0, 0, 0, time.UTC)}); err != nil {
		t.Fatal(err)
	}
	if err := svc.Scale(context.Background(), ScaleInput{Cluster: "k8s01", Namespace: "prod", Kind: KindStatefulSet, Name: "mysql", Replicas: 3}); err != nil {
		t.Fatal(err)
	}
	dep, _ := client.AppsV1().Deployments("dev").Get(context.Background(), "orders", metav1.GetOptions{})
	if dep.Spec.Template.Annotations["kubectl.kubernetes.io/restartedAt"] == "" {
		t.Fatal("restart annotation not set")
	}
	sts, _ := client.AppsV1().StatefulSets("prod").Get(context.Background(), "mysql", metav1.GetOptions{})
	if sts.Spec.Replicas == nil || *sts.Spec.Replicas != 3 {
		t.Fatalf("replicas = %v, want 3", sts.Spec.Replicas)
	}
}
