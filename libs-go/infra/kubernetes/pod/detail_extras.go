package pod

import (
	"context"

	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/fields"
	"k8s.io/client-go/kubernetes"
)

type DetailExtras struct {
	PersistentVolumeClaimList *corev1.PersistentVolumeClaimList
	EventList                 *corev1.EventList
}

func GetDetailExtras(ctx context.Context, clientset kubernetes.Interface, pod *corev1.Pod) DetailExtras {
	extras := DetailExtras{}

	pvcList, err := getPodPVCs(ctx, clientset, pod)
	if err == nil {
		extras.PersistentVolumeClaimList = pvcList
	}

	eventList, err := getPodEvents(ctx, clientset, pod)
	if err == nil {
		extras.EventList = eventList
	}

	return extras
}

func getPodPVCs(ctx context.Context, clientset kubernetes.Interface, pod *corev1.Pod) (*corev1.PersistentVolumeClaimList, error) {
	namespace := pod.Namespace
	pvcNames := make(map[string]struct{})

	for _, volume := range pod.Spec.Volumes {
		if volume.PersistentVolumeClaim != nil {
			pvcNames[volume.PersistentVolumeClaim.ClaimName] = struct{}{}
		}
	}

	if len(pvcNames) == 0 {
		return &corev1.PersistentVolumeClaimList{Items: []corev1.PersistentVolumeClaim{}}, nil
	}

	matchingPVCs := make([]corev1.PersistentVolumeClaim, 0, len(pvcNames))
	for claimName := range pvcNames {
		pvc, err := clientset.CoreV1().PersistentVolumeClaims(namespace).Get(ctx, claimName, metav1.GetOptions{})
		if err != nil {
			continue
		}
		matchingPVCs = append(matchingPVCs, *pvc)
	}

	return &corev1.PersistentVolumeClaimList{Items: matchingPVCs}, nil
}

func getPodEvents(ctx context.Context, clientset kubernetes.Interface, pod *corev1.Pod) (*corev1.EventList, error) {
	selector := fields.AndSelectors(
		fields.OneTermEqualSelector("involvedObject.kind", "Pod"),
		fields.OneTermEqualSelector("involvedObject.name", pod.Name),
		fields.OneTermEqualSelector("involvedObject.namespace", pod.Namespace),
	)
	return clientset.CoreV1().Events(pod.Namespace).List(ctx, metav1.ListOptions{FieldSelector: selector.String()})
}
