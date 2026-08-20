package cicd

import "testing"

func TestBuildTemplateConstants(t *testing.T) {
	if GradleJava == "" {
		t.Fatal("GradleJava should not be empty")
	}
	if Go == "" {
		t.Fatal("Go should not be empty")
	}
}
