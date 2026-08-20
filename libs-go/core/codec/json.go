package codec

import (
	"encoding/json"
	"fmt"
	"reflect"
)

// JSONMarshalIndent marshals an object to JSON with indentation.
func JSONMarshalIndent(v interface{}, prefix, indent string) (string, error) {
	data, err := json.MarshalIndent(v, prefix, indent)
	if err != nil {
		return "", fmt.Errorf("failed to marshal JSON: %w", err)
	}
	return string(data), nil
}

// JSONUnmarshalString unmarshals a JSON string into a struct.
func JSONUnmarshalString(jsonStr string, v interface{}) error {
	if err := json.Unmarshal([]byte(jsonStr), v); err != nil {
		return fmt.Errorf("failed to unmarshal JSON: %w", err)
	}
	return nil
}

// JSONMarshalString marshals an object to a JSON string.
func JSONMarshalString(v interface{}) (string, error) {
	data, err := json.Marshal(v)
	if err != nil {
		return "", fmt.Errorf("failed to marshal JSON: %w", err)
	}
	return string(data), nil
}

// SetField sets a field of a struct to a given value.
func SetField(obj interface{}, name string, value interface{}) error {
	structValue := reflect.ValueOf(obj).Elem()
	structFieldValue := structValue.FieldByName(name)

	if !structFieldValue.IsValid() {
		return fmt.Errorf("no such field: %s in obj", name)
	}

	if !structFieldValue.CanSet() {
		return fmt.Errorf("cannot set %s field value", name)
	}

	val := reflect.ValueOf(value)
	if structFieldValue.Type() != val.Type() {
		return fmt.Errorf("provided value type (%s) didn't match obj field type (%s)", val.Type(), structFieldValue.Type())
	}

	structFieldValue.Set(val)
	return nil
}

// FillStruct fills the fields of a struct with values from a map.
func FillStruct(m map[string]interface{}, st interface{}) error {
	for k, v := range m {
		if err := SetField(st, k, v); err != nil {
			return fmt.Errorf("error setting field %s: %w", k, err)
		}
	}
	return nil
}
