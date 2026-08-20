package sh

import (
	"fmt"
	"strings"
)

// Output wraps command output for structured parsing.
type Output struct {
	content string
}

// NewOutput creates an Output from a string.
func NewOutput(str string) Output {
	return Output{content: str}
}

// GetColumn returns the nth column of the line containing key.
func (output Output) GetColumn(key string, col int) (string, error) {
	if col < 0 {
		return "", fmt.Errorf("column index must be non-negative: %d", col)
	}
	lines := output.FilterBy(key)
	if len(lines) > 1 {
		return "", fmt.Errorf("multi lines has prefix: %s", key)
	}
	if len(lines) == 0 {
		return "", fmt.Errorf("no lines has prefix: %s", key)
	}
	fields := strings.Fields(lines[0])
	if col >= len(fields) {
		return "", fmt.Errorf("column index %d out of range for line: %s", col, lines[0])
	}
	return strings.TrimSpace(fields[col]), nil
}

// GetSuffix returns the value after the key on the same line (space-delimited).
func (output Output) GetSuffix(key string) (string, error) {
	lines := output.FilterBy(key)
	return CheckLineValue(lines, key, " ")
}

// GetValue returns the value after the key on the same line (colon-delimited).
func (output Output) GetValue(key string) (string, error) {
	lines := output.FilterBy(key)
	return CheckLineValue(lines, key, ":")
}

// CheckLineValue extracts value from exactly one matching line using the given delimiter.
func CheckLineValue(lines []string, key, delimiter string) (string, error) {
	if len(lines) > 1 {
		return "", fmt.Errorf("multi lines has prefix: %s", key)
	} else if len(lines) == 0 {
		return "", fmt.Errorf("no lines has prefix: %s", key)
	}
	parts := strings.SplitN(lines[0], delimiter, 2)
	if len(parts) != 2 {
		return "", fmt.Errorf("line has no delimiter %q for prefix %s: %s", delimiter, key, lines[0])
	}
	s := parts[1]
	s = strings.TrimSpace(s)
	return s, nil
}

// FilterBy returns lines that start with key (after trimming).
func (output Output) FilterBy(key string) []string {
	return output.FilterLines(func(str string) bool {
		s := strings.TrimSpace(str)
		return strings.HasPrefix(s, key)
	})
}

// FilterLines returns lines that match the predicate.
func (output Output) FilterLines(fn func(str string) bool) []string {
	lines := output.SplitLines()
	result := make([]string, 0, len(lines))
	for _, l := range lines {
		if fn(l) {
			result = append(result, l)
		}
	}
	return result
}

// SplitLines splits the output into lines.
func (output Output) SplitLines() []string {
	return strings.Split(output.content, "\n")
}

// ToMap converts multi-line colon-delimited output to a map.
func (output Output) ToMap() map[string]string {
	lines := output.SplitLines()
	result := make(map[string]string)
	for _, line := range lines {
		line = strings.TrimSpace(line)
		if line == "" {
			continue
		}
		parts := strings.SplitN(line, ":", 2)
		if len(parts) == 2 {
			result[strings.TrimSpace(parts[0])] = strings.TrimSpace(parts[1])
		}
	}
	return result
}
