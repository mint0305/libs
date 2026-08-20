package resource

import (
	"k8s.io/apimachinery/pkg/runtime/schema"
	"k8s.io/apimachinery/pkg/types"
)

type Kind string

const (
	KindService     Kind = "Service"
	KindDeployment  Kind = "Deployment"
	KindStatefulSet Kind = "StatefulSet"
	KindPod         Kind = "Pod"
)

type GetTypedInput struct {
	Cluster, Namespace, Name string
	Kind                     Kind
}
type ListTypedInput struct {
	Cluster, Namespace string
	Kind               Kind
}
type PatchTypedInput struct {
	Cluster, Namespace, Name string
	Kind                     Kind
	PatchType                types.PatchType
	Patch                    []byte
}
type GetDynamicInput struct {
	Cluster, Namespace, Name string
	GVR                      schema.GroupVersionResource
}
type ListDynamicInput struct {
	Cluster, Namespace string
	GVR                schema.GroupVersionResource
}
type PatchDynamicInput struct {
	Cluster, Namespace, Name string
	GVR                      schema.GroupVersionResource
	PatchType                types.PatchType
	Patch                    []byte
}

type UpdateMetadataTypedInput struct {
	Cluster, Namespace, Name string
	Kind                     Kind
	Labels                   map[string]string
	Annotations              map[string]string
}
