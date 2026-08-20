package i18n

import (
	"testing"
)

func TestBundleTranslatorTranslate(t *testing.T) {
	translator := &BundleTranslator{
		bundles: map[string]map[string]string{
			"en":    {"greeting": "Hello %s"},
			"zh-CN": {"greeting": "你好 %s"},
		},
	}

	got := translator.T("greeting", "en", "World")
	if got != "Hello World" {
		t.Fatalf("expected 'Hello World', got %q", got)
	}

	got = translator.T("greeting", "zh-CN", "世界")
	if got != "你好 世界" {
		t.Fatalf("expected '你好 世界', got %q", got)
	}
}

func TestBundleTranslatorFallback(t *testing.T) {
	translator := &BundleTranslator{
		bundles: map[string]map[string]string{
			"en": {"greeting": "Hello %s"},
		},
	}
	got := translator.T("greeting", "zh-CN", "World")
	if got != "Hello World" {
		t.Fatalf("expected fallback 'Hello World', got %q", got)
	}
}

func TestBundleTranslatorMissingKey(t *testing.T) {
	translator := &BundleTranslator{bundles: map[string]map[string]string{}}
	got := translator.T("missing.key", "en")
	if got != "missing.key" {
		t.Fatalf("expected key as fallback, got %q", got)
	}
}
