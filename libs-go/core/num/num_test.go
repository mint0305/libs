package num_test

import (
	"testing"
)

func TestRound(t *testing.T) {
	if got := num.Round(3.7); got != 4 {
		t.Fatalf("Round(3.7) = %v, want 4", got)
	}
}

func TestRoundToPrecision(t *testing.T) {
	if got := num.RoundToPrecision(3.14159, 2); got != 3.14 {
		t.Fatalf("RoundToPrecision(3.14159, 2) = %v, want 3.14", got)
	}
}

func TestClamp(t *testing.T) {
	if got := num.Clamp(10, 0, 5); got != 5 {
		t.Fatalf("Clamp(10, 0, 5) = %v, want 5", got)
	}
}
