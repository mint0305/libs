package resource

import (
	"context"
	"testing"

	appsv1 "k8s.io/api/apps/v1"
	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/apis/meta/v1/unstructured"
	"k8s.io/apimachinery/pkg/runtime"
	"k8s.io/apimachinery/pkg/runtime/schema"
	"k8s.io/apimachinery/pkg/types"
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
func provider(typed kubernetes.Interface, dyn *dynamicfake.FakeDynamicClient) *fakeClusterProvider {
	return &fakeClusterProvider{clients: coreprovider.Clients{Typed: typed, Dynamic: dyn, Config: &rest.Config{Host: "https://k8s.example"}}}
}

func TestTypedAndDynamic(t *testing.T) {
	typed := k8sfake.NewSimpleClientset(
		&appsv1.Deployment{ObjectMeta: metav1.ObjectMeta{Name: "dep", Namespace: "dev", Labels: map[string]string{"app": "x"}}},
		&corev1.Service{ObjectMeta: metav1.ObjectMeta{Name: "a", Namespace: "dev"}},
		&corev1.Service{ObjectMeta: metav1.ObjectMeta{Name: "b", Namespace: "dev", Labels: map[string]string{"env": "dev"}}},
	)
	gvr := schema.GroupVersionResource{Group: "apps", Version: "v1", Resource: "deployments"}
	obj := &unstructured.Unstructured{Object: map[string]any{"apiVersion": "apps/v1", "kind": "Deployment", "metadata": map[string]any{"name": "demo", "namespace": "dev"}}}
	dyn := dynamicfake.NewSimpleDynamicClientWithCustomListKinds(runtime.NewScheme(), map[schema.GroupVersionResource]string{gvr: "DeploymentList"}, obj)
	svc := NewService(provider(typed, dyn))

	listed, err := svc.ListTyped(context.Background(), ListTypedInput{Cluster: "k8s01", Namespace: "dev", Kind: KindService})
	if err != nil {
		t.Fatal(err)
	}
	if len(listed.(*corev1.ServiceList).Items) != 2 {
		t.Fatalf("want 2 services")
	}

	if _, err := svc.GetTyped(context.Background(), GetTypedInput{Cluster: "k8s01", Namespace: "dev", Kind: KindService, Name: "a"}); err != nil {
		t.Fatal(err)
	}
	if err := svc.PatchTyped(context.Background(), PatchTypedInput{Cluster: "k8s01", Namespace: "dev", Kind: KindService, Name: "b", PatchType: types.MergePatchType, Patch: []byte(`{"metadata":{"labels":{"team":"platform"}}}`)}); err != nil {
		t.Fatal(err)
	}

	if _, err := svc.GetDynamic(context.Background(), GetDynamicInput{Cluster: "k8s01", Namespace: "dev", GVR: gvr, Name: "demo"}); err != nil {
		t.Fatal(err)
	}
	if list, err := svc.ListDynamic(context.Background(), ListDynamicInput{Cluster: "k8s01", Namespace: "dev", GVR: gvr}); err != nil || len(list.Items) != 1 {
		t.Fatalf("dynamic list fail")
	}
	if err := svc.PatchDynamic(context.Background(), PatchDynamicInput{Cluster: "k8s01", Namespace: "dev", GVR: gvr, Name: "demo", PatchType: types.MergePatchType, Patch: []byte(`{"metadata":{"labels":{"team":"platform"}}}`)}); err != nil {
		t.Fatal(err)
	}

	if err := svc.UpdateMetadataTyped(context.Background(), UpdateMetadataTypedInput{
		Cluster:     "k8s01",
		Namespace:   "dev",
		Kind:        KindDeployment,
		Name:        "dep",
		Labels:      map[string]string{"app": "y"},
		Annotations: map[string]string{"owner": "platform"},
	}); err != nil {
		t.Fatal(err)
	}
	dep, err := typed.AppsV1().Deployments("dev").Get(context.Background(), "dep", metav1.GetOptions{})
	if err != nil {
		t.Fatal(err)
	}
	if dep.Labels["app"] != "y" || dep.Annotations["owner"] != "platform" {
		t.Fatalf("deployment metadata not updated: labels=%v annotations=%v", dep.Labels, dep.Annotations)
	}
}
