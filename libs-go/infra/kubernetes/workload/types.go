package workload

import "time"

type Kind string

const (
	KindDeployment  Kind = "Deployment"
	KindStatefulSet Kind = "StatefulSet"
)

type UpdateImageInput struct {
	Cluster       string
	Namespace     string
	Kind          Kind
	Name          string
	ContainerName string
	Image         string
}

type RestartInput struct {
	Cluster     string
	Namespace   string
	Kind        Kind
	Name        string
	RequestedAt time.Time
}

type ScaleInput struct {
	Cluster   string
	Namespace string
	Kind      Kind
	Name      string
	Replicas  int32
}
