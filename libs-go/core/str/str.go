package str

import (
	"strings"
	"unicode"
)

// ContainsAny checks if a string contains any of the given substrings.
func ContainsAny(s string, substrings []string) bool {
	for _, substr := range substrings {
		if strings.Contains(s, substr) {
			return true
		}
	}
	return false
}

func TrimEnd(s string, suffix string) string {
	return strings.TrimSuffix(s, suffix)
}

func TrimStart(s string, prefix string) string {
	return strings.TrimPrefix(s, prefix)
}

// Trim removes leading and trailing whitespace from a string.
func Trim(s string) string {
	return strings.TrimSpace(s)
}

// EqualsTrim compares two strings after trimming whitespace.
func EqualsTrim(a, b string) bool {
	return strings.TrimSpace(a) == strings.TrimSpace(b)
}

// EndsWith checks if a string ends with the specified suffix.
func EndsWith(s, suffix string) bool {
	return strings.HasSuffix(s, suffix)
}

// StartsWith checks if a string starts with the specified prefix.
func StartsWith(s, prefix string) bool {
	return strings.HasPrefix(s, prefix)
}

// RemovePrefix removes a prefix from a string if it exists.
func RemovePrefix(s, prefix string) string {
	if strings.HasPrefix(s, prefix) {
		return s[len(prefix):]
	}
	return s
}

// RemoveSuffix removes a suffix from a string if it exists.
func RemoveSuffix(s, suffix string) string {
	if strings.HasSuffix(s, suffix) {
		return s[:len(s)-len(suffix)]
	}
	return s
}

// Split splits a string by a separator and trims whitespace from each part.
func Split(s, sep string) []string {
	parts := strings.Split(s, sep)
	for i, part := range parts {
		parts[i] = strings.TrimSpace(part)
	}
	return parts
}

// TitleCase converts a string to title case.
func TitleCase(s string) string {
	return strings.Title(strings.ToLower(s))
}

// UpperCase converts a string to upper case.
func UpperCase(s string) string {
	return strings.ToUpper(s)
}

// LowerCase converts a string to lower case.
func LowerCase(s string) string {
	return strings.ToLower(s)
}

// Capitalize capitalizes the first letter of a string.
func Capitalize(s string) string {
	if s == "" {
		return s
	}
	runes := []rune(s)
	runes[0] = unicode.ToUpper(runes[0])
	return string(runes)
}

// Uncapitalize uncapitalizes the first letter of a string.
func Uncapitalize(s string) string {
	if s == "" {
		return s
	}
	runes := []rune(s)
	runes[0] = unicode.ToLower(runes[0])
	return string(runes)
}

// CountWords counts the number of words in a string.
func CountWords(s string) int {
	return len(strings.Fields(s))
}

// ReverseStr reverses a string.
func ReverseStr(s string) string {
	runes := []rune(s)
	for i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {
		runes[i], runes[j] = runes[j], runes[i]
	}
	return string(runes)
}

// IsAlpha checks if a string contains only alphabetic characters.
func IsAlpha(s string) bool {
	for _, r := range s {
		if !unicode.IsLetter(r) {
			return false
		}
	}
	return true
}

// IsNumeric checks if a string contains only numeric characters.
func IsNumeric(s string) bool {
	for _, r := range s {
		if !unicode.IsDigit(r) {
			return false
		}
	}
	return true
}

// IsAlphanumeric checks if a string contains only alphanumeric characters.
func IsAlphanumeric(s string) bool {
	for _, r := range s {
		if !unicode.IsLetter(r) && !unicode.IsDigit(r) {
			return false
		}
	}
	return true
}
