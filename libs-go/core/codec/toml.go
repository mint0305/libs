package codec

import (
	"os"

	"github.com/pelletier/go-toml/v2"
)

// LoadTomlFile loads a TOML file from the specified path and unmarshals it into a struct.
func LoadTomlFile(path string, v interface{}) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	return toml.Unmarshal(data, v)
}

// SaveTomlFile marshals a struct to TOML and writes it to a file.
func SaveTomlFile(path string, v interface{}) error {
	out, err := toml.Marshal(v)
	if err != nil {
		return err
	}
	return os.WriteFile(path, out, 0644)
}

// TomlMarshal marshals a struct to a TOML string.
func TomlMarshal(v interface{}) (string, error) {
	out, err := toml.Marshal(v)
	if err != nil {
		return "", err
	}
	return string(out), nil
}

// TomlUnmarshal unmarshals a TOML string into a struct.
func TomlUnmarshal(tomlStr string, v interface{}) error {
	return toml.Unmarshal([]byte(tomlStr), v)
}
