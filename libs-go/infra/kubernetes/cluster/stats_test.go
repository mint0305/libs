package cluster

import (
	"testing"

	corev1 "k8s.io/api/core/v1"
	"k8s.io/apimachinery/pkg/api/resource"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)

func TestPodRequestsAndLimits(t *testing.T) {
	pod := &corev1.Pod{
		Spec: corev1.PodSpec{
			Containers: []corev1.Container{
				{
					Resources: corev1.ResourceRequirements{
						Requests: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("100m"),
							corev1.ResourceMemory: resource.MustParse("100Mi"),
						},
						Limits: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("400m"),
							corev1.ResourceMemory: resource.MustParse("400Mi"),
						},
					},
				},
				{
					Resources: corev1.ResourceRequirements{
						Requests: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("200m"),
							corev1.ResourceMemory: resource.MustParse("200Mi"),
						},
						Limits: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("400m"),
							corev1.ResourceMemory: resource.MustParse("400Mi"),
						},
					},
				},
			},
			InitContainers: []corev1.Container{
				{
					Resources: corev1.ResourceRequirements{
						Requests: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("500m"),
							corev1.ResourceMemory: resource.MustParse("128Mi"),
						},
						Limits: corev1.ResourceList{
							corev1.ResourceCPU:    resource.MustParse("1000m"),
							corev1.ResourceMemory: resource.MustParse("100Mi"),
						},
					},
				},
			},
			Overhead: corev1.ResourceList{
				corev1.ResourceCPU:    resource.MustParse("50m"),
				corev1.ResourceMemory: resource.MustParse("64Mi"),
			},
		},
	}

	reqs, limits, err := PodRequestsAndLimits(pod)
	if err != nil {
		t.Fatalf("PodRequestsAndLimits() error = %v", err)
	}

	if got, want := reqs.Cpu().MilliValue(), int64(550); got != want {
		t.Fatalf("requests.cpu = %d, want %d", got, want)
	}
	if got, want := limits.Cpu().MilliValue(), int64(1050); got != want {
		t.Fatalf("limits.cpu = %d, want %d", got, want)
	}

	wantReqMemQ := resource.MustParse("364Mi")
	wantReqMem := wantReqMemQ.Value()
	if got := reqs.Memory().Value(); got != wantReqMem {
		t.Fatalf("requests.memory = %d, want %d", got, wantReqMem)
	}
	wantLimitMemQ := resource.MustParse("864Mi")
	wantLimitMem := wantLimitMemQ.Value()
	if got := limits.Memory().Value(); got != wantLimitMem {
		t.Fatalf("limits.memory = %d, want %d", got, wantLimitMem)
	}
}

func TestCalculateNodeAllocatedResources(t *testing.T) {
	node := corev1.Node{
		ObjectMeta: metav1.ObjectMeta{Name: "n1"},
		Status: corev1.NodeStatus{
			Allocatable: corev1.ResourceList{
				corev1.ResourceCPU:    resource.MustParse("2"),
				corev1.ResourceMemory: resource.MustParse("8Gi"),
			},
			Capacity: corev1.ResourceList{
				corev1.ResourcePods: resource.MustParse("10"),
			},
		},
	}

	pods := &corev1.PodList{
		Items: []corev1.Pod{
			{
				Spec: corev1.PodSpec{
					Containers: []corev1.Container{
						{
							Resources: corev1.ResourceRequirements{
								Requests: corev1.ResourceList{
									corev1.ResourceCPU:    resource.MustParse("200m"),
									corev1.ResourceMemory: resource.MustParse("512Mi"),
								},
								Limits: corev1.ResourceList{
									corev1.ResourceCPU:    resource.MustParse("400m"),
									corev1.ResourceMemory: resource.MustParse("1Gi"),
								},
							},
						},
					},
				},
			},
			{
				Spec: corev1.PodSpec{
					Containers: []corev1.Container{
						{
							Resources: corev1.ResourceRequirements{
								Requests: corev1.ResourceList{
									corev1.ResourceCPU:    resource.MustParse("300m"),
									corev1.ResourceMemory: resource.MustParse("256Mi"),
								},
								Limits: corev1.ResourceList{
									corev1.ResourceCPU:    resource.MustParse("500m"),
									corev1.ResourceMemory: resource.MustParse("512Mi"),
								},
							},
						},
					},
				},
			},
		},
	}

	got, err := CalculateNodeAllocatedResources(node, pods)
	if err != nil {
		t.Fatalf("CalculateNodeAllocatedResources() error = %v", err)
	}

	if got.AllocatedPods != 2 {
		t.Fatalf("AllocatedPods = %d, want 2", got.AllocatedPods)
	}
	if got.CPURequests != 500 {
		t.Fatalf("CPURequests = %d, want 500", got.CPURequests)
	}
	if got.CPULimits != 900 {
		t.Fatalf("CPULimits = %d, want 900", got.CPULimits)
	}
	if got.PodCapacity != 10 {
		t.Fatalf("PodCapacity = %d, want 10", got.PodCapacity)
	}
}
