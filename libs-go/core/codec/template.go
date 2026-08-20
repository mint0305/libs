package codec

import (
	"bytes"
	"fmt"
	"os"
	"path/filepath"
	"text/template"
)

// Render renders a template with given data.
func Render(tmpl string, data interface{}) (string, error) {
	t, err := template.New("template").Parse(tmpl)
	if err != nil {
		return "", fmt.Errorf("failed to parse template: %w", err)
	}

	var buf bytes.Buffer
	err = t.Execute(&buf, data)
	if err != nil {
		return "", fmt.Errorf("failed to execute template: %w", err)
	}

	return buf.String(), nil
}

// RenderWithFuncMap renders a template with given data and custom functions.
func RenderWithFuncMap(tmpl string, data interface{}, funcMap template.FuncMap) (string, error) {
	t := template.New("template").Funcs(funcMap)

	parsedTmpl, err := t.Parse(tmpl)
	if err != nil {
		return "", fmt.Errorf("failed to parse template with functions: %w", err)
	}

	var buf bytes.Buffer
	err = parsedTmpl.Execute(&buf, data)
	if err != nil {
		return "", fmt.Errorf("failed to execute template with functions: %w", err)
	}

	return buf.String(), nil
}

// RenderFromFile renders a template from a file with given data.
func RenderFromFile(filePath string, data interface{}) (string, error) {
	tmplBytes, err := os.ReadFile(filePath)
	if err != nil {
		return "", fmt.Errorf("failed to read template file %s: %w", filePath, err)
	}

	t, err := template.New(filepath.Base(filePath)).Parse(string(tmplBytes))
	if err != nil {
		return "", fmt.Errorf("failed to parse template file %s: %w", filePath, err)
	}

	var buf bytes.Buffer
	err = t.Execute(&buf, data)
	if err != nil {
		return "", fmt.Errorf("failed to execute template file %s: %w", filePath, err)
	}

	return buf.String(), nil
}
