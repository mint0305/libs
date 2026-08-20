package pod

import (
	"context"
	"testing"

	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	k8sfake "k8s.io/client-go/kubernetes/fake"
)

func TestGetDetailExtras_ReturnsPVCsAndEvents(t *testing.T) {
	t.Parallel()

	pod := &corev1.Pod{
		ObjectMeta: metav1.ObjectMeta{Name: "pod-1", Namespace: "dev"},
		Spec: corev1.PodSpec{
			Volumes: []corev1.Volume{
				{
					Name: "data",
					VolumeSource: corev1.VolumeSource{
						PersistentVolumeClaim: &corev1.PersistentVolumeClaimVolumeSource{ClaimName: "pvc-1"},
					},
				},
			},
		},
	}

	client := k8sfake.NewSimpleClientset(
		&corev1.PersistentVolumeClaim{ObjectMeta: metav1.ObjectMeta{Name: "pvc-1", Namespace: "dev"}},
		&corev1.Event{
			ObjectMeta: metav1.ObjectMeta{Name: "evt-1", Namespace: "dev"},
			InvolvedObject: corev1.ObjectReference{
				Kind:      "Pod",
				Name:      "pod-1",
				Namespace: "dev",
			},
		},
	)

	extras := GetDetailExtras(context.Background(), client, pod)
	if extras.PersistentVolumeClaimList == nil || len(extras.PersistentVolumeClaimList.Items) != 1 {
		t.Fatalf("unexpected pvc list: %#v", extras.PersistentVolumeClaimList)
	}
	if extras.EventList == nil {
		t.Fatal("event list should not be nil")
	}
}

func TestGetDetailExtras_NoPVCVolumes(t *testing.T) {
	t.Parallel()

	pod := &corev1.Pod{
		ObjectMeta: metav1.ObjectMeta{Name: "pod-1", Namespace: "dev"},
		Spec:       corev1.PodSpec{Volumes: []corev1.Volume{}},
	}
	client := k8sfake.NewSimpleClientset()

	extras := GetDetailExtras(context.Background(), client, pod)
	if extras.PersistentVolumeClaimList == nil {
		t.Fatal("pvc list should be present even when empty")
	}
	if len(extras.PersistentVolumeClaimList.Items) != 0 {
		t.Fatalf("expected empty pvc list, got %d", len(extras.PersistentVolumeClaimList.Items))
	}
}
