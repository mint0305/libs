package term_test

import (
	"strings"
	"testing"
)

func TestSprintfColor(t *testing.T) {
	result := term.SprintfColor(term.Green, "hello %s", "world")
	if !strings.Contains(result, "hello world") {
		t.Fatalf("SprintfColor output should contain 'hello world', got: %s", result)
	}
}

func TestIsTerminal(t *testing.T) {
	_ = term.IsTerminal()
}
