package codec

import (
	"encoding/json"
	"fmt"
	"os"

	"gopkg.in/yaml.v3"
)

// ParseYamlText parses a YAML string into a struct.
func ParseYamlText[T any](text string, v T) T {
	err := yaml.Unmarshal([]byte(text), v)
	if err != nil {
		panic(fmt.Errorf("failed to parse YAML text: %w", err))
	}
	return v
}

// ParseYamlTextWithError parses a YAML string into a struct and returns error.
func ParseYamlTextWithError[T any](text string, v T) error {
	return yaml.Unmarshal([]byte(text), v)
}

// ParseFile parses a YAML file into a struct and returns an error.
func ParseFile(path string, v interface{}) error {
	data, err := os.ReadFile(path)
	if err != nil {
		panic(fmt.Errorf("parse yaml file to string failed: %w", err))
	}
	return yaml.Unmarshal(data, v)
}

// ParseYamlFile parses a YAML file into a struct (panics on error).
func ParseYamlFile(path string, v interface{}) {
	data, err := os.ReadFile(path)
	if err != nil {
		panic(fmt.Errorf("parse yaml file to string failed: %w", err))
	}
	if err := yaml.Unmarshal(data, v); err != nil {
		panic(fmt.Errorf("failed to parse YAML file %s: %w", path, err))
	}
}

// MarshalYaml marshals an object to YAML format.
func MarshalYaml(v interface{}) []byte {
	data, err := yaml.Marshal(v)
	if err != nil {
		panic(fmt.Errorf("failed to marshal YAML: %w", err))
	}
	return data
}

// MarshalYamlToText marshals an object to YAML text.
func MarshalYamlToText(v interface{}) string {
	return string(MarshalYaml(v))
}

// MarshalJsonToText marshals an object to JSON text.
func MarshalJsonToText(v interface{}) string {
	data, err := json.Marshal(v)
	if err != nil {
		panic(fmt.Errorf("failed to marshal JSON: %w", err))
	}
	return string(data)
}

// PrettyPrintYaml formats a YAML string with indentation for better readability.
func PrettyPrintYaml(yamlStr string) (string, error) {
	var v interface{}
	if err := yaml.Unmarshal([]byte(yamlStr), &v); err != nil {
		return "", fmt.Errorf("failed to parse YAML for pretty printing: %w", err)
	}

	pretty, err := yaml.Marshal(v)
	if err != nil {
		return "", fmt.Errorf("failed to indent YAML: %w", err)
	}

	return string(pretty), nil
}
