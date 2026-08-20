package cluster

import (
	corev1 "k8s.io/api/core/v1"
	"k8s.io/apimachinery/pkg/api/resource"
)

type NodeAllocatedResources struct {
	AllocatedPods          int     `json:"allocatedPods"`
	PodCapacity            int64   `json:"podCapacity"`
	PodFraction            float64 `json:"podFraction"`
	CPURequests            int64   `json:"cpuRequests"`
	CPURequestsFraction    float64 `json:"cpuRequestsFraction"`
	CPULimits              int64   `json:"cpuLimits"`
	CPULimitsFraction      float64 `json:"cpuLimitsFraction"`
	MemoryRequests         int64   `json:"memoryRequests"`
	MemoryRequestsFraction float64 `json:"memoryRequestsFraction"`
	MemoryLimits           int64   `json:"memoryLimits"`
	MemoryLimitsFraction   float64 `json:"memoryLimitsFraction"`
}

type NodeMetrics struct {
	CPUUsagePercent    *float64 `json:"cpuUsagePercent,omitempty"`
	MemoryUsagePercent *float64 `json:"memoryUsagePercent,omitempty"`
}

type NodeWithAllocatedResources struct {
	corev1.Node
	AllocatedResources *NodeAllocatedResources `json:"allocatedResources,omitempty"`
	Metrics            *NodeMetrics            `json:"metrics,omitempty"`
}

func PodRequestsAndLimits(pod *corev1.Pod) (reqs, limits corev1.ResourceList, err error) {
	reqs = corev1.ResourceList{}
	limits = corev1.ResourceList{}

	for _, container := range pod.Spec.Containers {
		for name, quantity := range container.Resources.Requests {
			if value, ok := reqs[name]; !ok {
				reqs[name] = quantity.DeepCopy()
			} else {
				value.Add(quantity)
				reqs[name] = value
			}
		}
		for name, quantity := range container.Resources.Limits {
			if value, ok := limits[name]; !ok {
				limits[name] = quantity.DeepCopy()
			} else {
				value.Add(quantity)
				limits[name] = value
			}
		}
	}

	for _, container := range pod.Spec.InitContainers {
		for name, quantity := range container.Resources.Requests {
			if value, ok := reqs[name]; !ok {
				reqs[name] = quantity.DeepCopy()
			} else if quantity.Cmp(value) > 0 {
				reqs[name] = quantity.DeepCopy()
			}
		}
		for name, quantity := range container.Resources.Limits {
			if value, ok := limits[name]; !ok {
				limits[name] = quantity.DeepCopy()
			} else if quantity.Cmp(value) > 0 {
				limits[name] = quantity.DeepCopy()
			}
		}
	}

	if pod.Spec.Overhead != nil {
		for name, quantity := range pod.Spec.Overhead {
			if value, ok := reqs[name]; !ok {
				reqs[name] = quantity.DeepCopy()
			} else {
				value.Add(quantity)
				reqs[name] = value
			}

			if value, ok := limits[name]; ok && !value.IsZero() {
				value.Add(quantity)
				limits[name] = value
			}
		}
	}

	return reqs, limits, nil
}

func CalculateNodeAllocatedResources(node corev1.Node, podList *corev1.PodList) (*NodeAllocatedResources, error) {
	reqs, limits := map[corev1.ResourceName]resource.Quantity{}, map[corev1.ResourceName]resource.Quantity{}

	for i := range podList.Items {
		podReqs, podLimits, err := PodRequestsAndLimits(&podList.Items[i])
		if err != nil {
			return nil, err
		}

		for podReqName, podReqValue := range podReqs {
			if value, ok := reqs[podReqName]; !ok {
				reqs[podReqName] = podReqValue.DeepCopy()
			} else {
				value.Add(podReqValue)
				reqs[podReqName] = value
			}
		}

		for podLimitName, podLimitValue := range podLimits {
			if value, ok := limits[podLimitName]; !ok {
				limits[podLimitName] = podLimitValue.DeepCopy()
			} else {
				value.Add(podLimitValue)
				limits[podLimitName] = value
			}
		}
	}

	cpuRequests := reqs[corev1.ResourceCPU]
	cpuLimits := limits[corev1.ResourceCPU]
	memoryRequests := reqs[corev1.ResourceMemory]
	memoryLimits := limits[corev1.ResourceMemory]

	var cpuRequestsFraction, cpuLimitsFraction float64
	if capacity := float64(node.Status.Allocatable.Cpu().MilliValue()); capacity > 0 {
		cpuRequestsFraction = float64(cpuRequests.MilliValue()) / capacity * 100
		cpuLimitsFraction = float64(cpuLimits.MilliValue()) / capacity * 100
	}

	var memoryRequestsFraction, memoryLimitsFraction float64
	if capacity := float64(node.Status.Allocatable.Memory().Value()); capacity > 0 {
		memoryRequestsFraction = float64(memoryRequests.Value()) / capacity * 100
		memoryLimitsFraction = float64(memoryLimits.Value()) / capacity * 100
	}

	var podFraction float64
	podCapacity := node.Status.Capacity.Pods().Value()
	if podCapacity > 0 {
		podFraction = float64(len(podList.Items)) / float64(podCapacity) * 100
	}

	return &NodeAllocatedResources{
		AllocatedPods:          len(podList.Items),
		PodCapacity:            podCapacity,
		PodFraction:            podFraction,
		CPURequests:            cpuRequests.MilliValue(),
		CPURequestsFraction:    cpuRequestsFraction,
		CPULimits:              cpuLimits.MilliValue(),
		CPULimitsFraction:      cpuLimitsFraction,
		MemoryRequests:         memoryRequests.Value(),
		MemoryRequestsFraction: memoryRequestsFraction,
		MemoryLimits:           memoryLimits.Value(),
		MemoryLimitsFraction:   memoryLimitsFraction,
	}, nil
}
