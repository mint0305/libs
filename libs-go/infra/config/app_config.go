package config

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"gopkg.in/yaml.v3"
)

const DefaultProfileEnv = "SPRING_PROFILES_ACTIVE"

// DirectoryConfigOptions controls loading config from a specific directory:
// base file is {appName}.yaml and profile file is {appName}-{profile}.yaml.
type DirectoryConfigOptions struct {
	AppName string
	// Dir defaults to "." when empty.
	Dir string
	// ConfigDirEnv defaults to APP_CONFIG_DIR when empty.
	ConfigDirEnv string
	// ProfileEnv defaults to SPRING_PROFILES_ACTIVE when empty.
	ProfileEnv string
	// Required controls whether profile file is required.
	Required bool
}

// LoadEnvironmentFromDir loads base + profile YAML from a directory.
// Profile is resolved in priority order: env var (SPRING_PROFILES_ACTIVE) > base YAML spring.profiles.active.
// Base file is optional; profile file is required when opts.Required is true.
func LoadEnvironmentFromDir(opts DirectoryConfigOptions) (*Environment, error) {
	dir := ResolveConfigDir(opts)
	basePath := filepath.Join(dir, opts.AppName+".yaml")

	merged := make(map[string]interface{})

	baseMap, err := readYAMLMap(basePath, false)
	if err != nil {
		return nil, err
	}
	merged = deepMergeMaps(merged, baseMap)

	profile := resolveProfile(opts, baseMap)

	if profile != "" {
		profilePath := filepath.Join(dir, fmt.Sprintf("%s-%s.yaml", opts.AppName, profile))
		profileMap, err := readYAMLMap(profilePath, opts.Required)
		if err != nil {
			return nil, err
		}
		merged = deepMergeMaps(merged, profileMap)
	}

	return newEnvironment(merged), nil
}

// resolveProfile resolves the active profile with priority: env var > base YAML spring.profiles.active.
func resolveProfile(opts DirectoryConfigOptions, baseMap map[string]interface{}) string {
	profileEnv := firstNonEmpty(opts.ProfileEnv, DefaultProfileEnv)
	if v := strings.TrimSpace(os.Getenv(profileEnv)); v != "" {
		return v
	}
	return extractSpringProfile(baseMap)
}

// extractSpringProfile reads spring.profiles.active from a YAML map.
func extractSpringProfile(data map[string]interface{}) string {
	spring, ok := data["spring"].(map[string]interface{})
	if !ok {
		return ""
	}
	profiles, ok := spring["profiles"].(map[string]interface{})
	if !ok {
		return ""
	}
	if active, ok := profiles["active"].(string); ok {
		return strings.TrimSpace(active)
	}
	return ""
}

func ResolveConfigDir(opts DirectoryConfigOptions) string {
	envName := firstNonEmpty(opts.ConfigDirEnv, "APP_CONFIG_DIR")
	if dir := strings.TrimSpace(os.Getenv(envName)); dir != "" {
		return dir
	}
	if dir := strings.TrimSpace(opts.Dir); dir != "" {
		return dir
	}
	return "."
}

func LoadEnvironmentFromAppDir(appName string) (*Environment, error) {
	return LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  appName,
		Required: true,
	})
}

func readYAMLMap(path string, required bool) (map[string]interface{}, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) && !required {
			return nil, nil
		}
		return nil, fmt.Errorf("read config file %s: %w", path, err)
	}

	var result map[string]interface{}
	if err := yaml.Unmarshal(data, &result); err != nil {
		return nil, fmt.Errorf("parse config file %s: %w", path, err)
	}
	if result == nil {
		return map[string]interface{}{}, nil
	}
	return result, nil
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if strings.TrimSpace(value) != "" {
			return value
		}
	}
	return ""
}
