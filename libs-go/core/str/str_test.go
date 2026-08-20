package str_test

import (
	"common.libs/core/str"
	"testing"
)

func TestTrim(t *testing.T) {
	got := str.Trim("  hello  ")
	if got != "hello" {
		t.Fatalf("Trim expected 'hello', got '%s'", got)
	}
}

func TestDefault(t *testing.T) {
	got := str.Default("", "fallback")
	if got != "fallback" {
		t.Fatalf("Default expected 'fallback', got '%s'", got)
	}
}

func TestContains(t *testing.T) {
	if !str.Contains([]int{1, 2, 3}, 2) {
		t.Fatal("Contains([]int{1,2,3}, 2) should be true")
	}
}

func TestFilter(t *testing.T) {
	result := str.Filter([]int{1, 2, 3, 4}, func(x int) bool { return x%2 == 0 })
	if len(result) != 2 || result[0] != 2 || result[1] != 4 {
		t.Fatalf("Filter expected [2 4], got %v", result)
	}
}
