package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"

	"gopkg.in/yaml.v3"
)

// Environment holds the merged configuration from base + profile YAML files.
// Scalar getters apply an env var override before falling back to YAML values:
// the override key is derived by uppercasing the dotted path and replacing dots
// and hyphens with underscores (e.g. "server.tls-skip-verify" → "SERVER_TLS_SKIP_VERIFY").
type Environment struct {
	data map[string]interface{}
}

// newEnvironment wraps an already-parsed map.
func newEnvironment(data map[string]interface{}) *Environment {
	if data == nil {
		data = make(map[string]interface{})
	}
	return &Environment{data: data}
}

// LoadEnvironmentFromYAML parses a single YAML document into an Environment.
// Useful for constructing test environments.
func LoadEnvironmentFromYAML(data []byte) (*Environment, error) {
	return newEnvironmentFromYAML(data, nil)
}

// newEnvironmentFromYAML deep-merges base and profile YAML bytes into an Environment.
// Either argument may be nil (treated as empty).
func newEnvironmentFromYAML(base, profile []byte) (*Environment, error) {
	var baseMap, profileMap map[string]interface{}
	if len(base) > 0 {
		if err := yaml.Unmarshal(base, &baseMap); err != nil {
			return nil, fmt.Errorf("parse base yaml: %w", err)
		}
	}
	if len(profile) > 0 {
		if err := yaml.Unmarshal(profile, &profileMap); err != nil {
			return nil, fmt.Errorf("parse profile yaml: %w", err)
		}
	}
	if baseMap == nil {
		baseMap = make(map[string]interface{})
	}
	if profileMap == nil {
		profileMap = make(map[string]interface{})
	}
	return newEnvironment(deepMergeMaps(baseMap, profileMap)), nil
}

// deepMergeMaps merges override into base recursively. Override wins for
// scalars and lists; maps are merged so base keys not in override are retained.
func deepMergeMaps(base, override map[string]interface{}) map[string]interface{} {
	result := make(map[string]interface{}, len(base))
	for k, v := range base {
		result[k] = v
	}
	for k, v := range override {
		if bv, ok := result[k]; ok {
			bm, bIsMap := bv.(map[string]interface{})
			om, oIsMap := v.(map[string]interface{})
			if bIsMap && oIsMap {
				result[k] = deepMergeMaps(bm, om)
				continue
			}
		}
		result[k] = v
	}
	return result
}

// Has reports whether the given dotted path was explicitly set in the YAML.
func (e *Environment) Has(path string) bool {
	_, ok := e.navigate(path)
	return ok
}

// String returns the string value at path, with env var override applied.
// Falls back to def when the path is absent or not a string.
func (e *Environment) String(path, def string) string {
	if v := os.Getenv(pathToEnvKey(path)); v != "" {
		return v
	}
	raw, ok := e.navigate(path)
	if !ok {
		return def
	}
	switch v := raw.(type) {
	case string:
		return v
	case int, int64, float64, bool:
		return fmt.Sprintf("%v", v)
	}
	return def
}

// Int returns the int value at path, with env var override applied.
func (e *Environment) Int(path string, def int) int {
	if v := os.Getenv(pathToEnvKey(path)); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	raw, ok := e.navigate(path)
	if !ok {
		return def
	}
	switch v := raw.(type) {
	case int:
		return v
	case int64:
		return int(v)
	case float64:
		return int(v)
	}
	return def
}

// Bool returns the bool value at path, with env var override applied.
// The env var accepts "true"/"1" as true; anything else is false.
func (e *Environment) Bool(path string, def bool) bool {
	if v := os.Getenv(pathToEnvKey(path)); v != "" {
		return v == "true" || v == "1"
	}
	raw, ok := e.navigate(path)
	if !ok {
		return def
	}
	if b, ok := raw.(bool); ok {
		return b
	}
	return def
}

// Strings returns the string-slice value at path, with env var override applied.
// The env var is split on commas (e.g. "a,b,c").
func (e *Environment) Strings(path string, def []string) []string {
	if v := os.Getenv(pathToEnvKey(path)); v != "" {
		return strings.Split(v, ",")
	}
	raw, ok := e.navigate(path)
	if !ok {
		return def
	}
	switch v := raw.(type) {
	case []interface{}:
		result := make([]string, 0, len(v))
		for _, item := range v {
			if s, ok := item.(string); ok {
				result = append(result, s)
			}
		}
		return result
	case []string:
		return v
	}
	return def
}

// Bind unmarshals the YAML subtree at path into target.
// Returns nil without modifying target when the path is absent.
// Empty path binds the full root object.
func (e *Environment) Bind(path string, target interface{}) error {
	raw, ok := e.navigate(path)
	if !ok {
		return nil
	}
	b, err := yaml.Marshal(raw)
	if err != nil {
		return fmt.Errorf("marshal subtree at %q: %w", path, err)
	}
	if err := yaml.Unmarshal(b, target); err != nil {
		return fmt.Errorf("unmarshal subtree at %q: %w", path, err)
	}
	return nil
}

// navigate traverses data using a dot-separated path.
func (e *Environment) navigate(path string) (interface{}, bool) {
	if strings.TrimSpace(path) == "" {
		return e.data, true
	}
	parts := strings.Split(path, ".")
	var current interface{} = e.data
	for _, part := range parts {
		m, ok := current.(map[string]interface{})
		if !ok {
			return nil, false
		}
		current, ok = m[part]
		if !ok {
			return nil, false
		}
	}
	return current, true
}

// pathToEnvKey converts a dotted config path to an uppercase env var name.
// "server.tls-skip-verify" → "SERVER_TLS_SKIP_VERIFY"
func pathToEnvKey(path string) string {
	r := strings.NewReplacer(".", "_", "-", "_")
	return strings.ToUpper(r.Replace(path))
}
