package codec_test

import (
	"strings"
	"testing"
)

func TestTomlMarshalUnmarshal(t *testing.T) {
	type Config struct {
		Name string `toml:"name"`
	}
	out, err := codec.TomlMarshal(Config{Name: "test"})
	if err != nil {
		t.Fatalf("TomlMarshal failed: %v", err)
	}
	if !strings.Contains(out, "test") {
		t.Fatalf("expected 'test' in TOML output, got: %s", out)
	}
}

func TestParseYamlText(t *testing.T) {
	type Data struct {
		Name string `yaml:"name"`
	}
	d := &Data{}
	codec.ParseYamlText("name: hello", d)
	if d.Name != "hello" {
		t.Fatalf("expected 'hello', got: %s", d.Name)
	}
}

func TestRender(t *testing.T) {
	result, err := codec.Render("Hello {{.Name}}", map[string]string{"Name": "world"})
	if err != nil {
		t.Fatalf("Render failed: %v", err)
	}
	if result != "Hello world" {
		t.Fatalf("expected 'Hello world', got: %s", result)
	}
}

func TestJSONMarshalString(t *testing.T) {
	out, err := codec.JSONMarshalString(map[string]string{"key": "val"})
	if err != nil {
		t.Fatalf("JSONMarshalString failed: %v", err)
	}
	if !strings.Contains(out, "val") {
		t.Fatalf("expected 'val' in JSON output, got: %s", out)
	}
}
