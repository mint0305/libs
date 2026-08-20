package str

import "strings"

// Default returns the value if it's not zero, otherwise returns the default value.
func Default[T comparable](value T, defaultValue T) T {
	var zero T
	if value == zero {
		return defaultValue
	}
	return value
}

// StrToInterfaces converts a slice of strings to a slice of interfaces.
func StrToInterfaces(params []string) []interface{} {
	args := make([]interface{}, len(params))
	for i, param := range params {
		args[i] = param
	}
	return args
}

// ContainsKey checks if the given map contains the specified key.
func ContainsKey[V any](m map[string]V, key string) bool {
	_, exists := m[key]
	return exists
}

// TrimMapKeys returns a new map with whitespace trimmed from the keys.
func TrimMapKeys(m map[string]string) map[string]string {
	trimmedMap := make(map[string]string)
	for key, value := range m {
		trimmedKey := strings.TrimSpace(key)
		trimmedMap[trimmedKey] = value
	}
	return trimmedMap
}
