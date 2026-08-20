package notify

import (
	"testing"
)

func TestDingConfigStruct(t *testing.T) {
	cfg := DingConfig{Url: "https://example.com"}
	if cfg.Url == "" {
		t.Fatal("Url should be set")
	}
}
