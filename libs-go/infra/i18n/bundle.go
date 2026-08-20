package i18n

import (
	"fmt"
	"os"
	"path/filepath"

	"gopkg.in/yaml.v3"
)

// BundleTranslator loads YAML message bundles from a directory.
// Files are named {locale}.yaml (e.g., en.yaml, zh-CN.yaml).
type BundleTranslator struct {
	bundles map[string]map[string]string
}

func NewBundleTranslator(dir string) (*BundleTranslator, error) {
	t := &BundleTranslator{bundles: make(map[string]map[string]string)}

	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, fmt.Errorf("read i18n dir: %w", err)
	}

	for _, e := range entries {
		if e.IsDir() || filepath.Ext(e.Name()) != ".yaml" {
			continue
		}
		locale := e.Name()[:len(e.Name())-5]
		data, err := os.ReadFile(filepath.Join(dir, e.Name()))
		if err != nil {
			return nil, fmt.Errorf("read %s: %w", e.Name(), err)
		}
		var msgs map[string]string
		if err := yaml.Unmarshal(data, &msgs); err != nil {
			return nil, fmt.Errorf("parse %s: %w", e.Name(), err)
		}
		t.bundles[locale] = msgs
	}

	return t, nil
}

func (t *BundleTranslator) T(key, locale string, args ...interface{}) string {
	if msgs, ok := t.bundles[locale]; ok {
		if msg, ok := msgs[key]; ok {
			if len(args) > 0 {
				return fmt.Sprintf(msg, args...)
			}
			return msg
		}
	}
	if msgs, ok := t.bundles["en"]; ok {
		if msg, ok := msgs[key]; ok {
			if len(args) > 0 {
				return fmt.Sprintf(msg, args...)
			}
			return msg
		}
	}
	return key
}
