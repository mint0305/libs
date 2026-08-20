package str

import (
	"cmp"
	"fmt"
)

// Contains checks if a slice contains a specific element.
func Contains[T comparable](arr []T, target T) bool {
	for _, v := range arr {
		if v == target {
			return true
		}
	}
	return false
}

// IsEmpty checks if a slice is empty.
func IsEmpty[T any](arr []T) bool {
	return len(arr) == 0
}

// ContainsFunc checks if a slice contains an element that satisfies the predicate.
func ContainsFunc[T any](arr []T, predicate func(T) bool) bool {
	for _, v := range arr {
		if predicate(v) {
			return true
		}
	}
	return false
}

// Filter filters a slice based on a predicate function.
func Filter[T any](slice []T, predicate func(T) bool) []T {
	result := make([]T, 0, len(slice))
	for _, v := range slice {
		if predicate(v) {
			result = append(result, v)
		}
	}
	return result
}

// Map transforms a slice by applying a function to each element.
func Map[T, U any](slice []T, fn func(T) U) []U {
	result := make([]U, len(slice))
	for i, v := range slice {
		result[i] = fn(v)
	}
	return result
}

// Reduce reduces a slice to a single value using a reducer function.
func Reduce[T, U any](slice []T, initial U, fn func(U, T) U) U {
	result := initial
	for _, v := range slice {
		result = fn(result, v)
	}
	return result
}

// Find finds the first element that satisfies the predicate.
func Find[T any](slice []T, predicate func(T) bool) (T, bool) {
	for _, v := range slice {
		if predicate(v) {
			return v, true
		}
	}
	var zero T
	return zero, false
}

// FindIndex finds the index of the first element that satisfies the predicate.
func FindIndex[T any](slice []T, predicate func(T) bool) int {
	for i, v := range slice {
		if predicate(v) {
			return i
		}
	}
	return -1
}

// All checks if all elements satisfy the predicate.
func All[T any](slice []T, predicate func(T) bool) bool {
	for _, v := range slice {
		if !predicate(v) {
			return false
		}
	}
	return true
}

// Any checks if any element satisfies the predicate.
func Any[T any](slice []T, predicate func(T) bool) bool {
	for _, v := range slice {
		if predicate(v) {
			return true
		}
	}
	return false
}

// Unique returns a slice with duplicate elements removed.
func Unique[T comparable](slice []T) []T {
	seen := make(map[T]bool)
	result := make([]T, 0)
	for _, v := range slice {
		if !seen[v] {
			seen[v] = true
			result = append(result, v)
		}
	}
	return result
}

// UniqueBy returns a slice with duplicate elements removed based on a key function.
func UniqueBy[T any, K comparable](slice []T, keyFn func(T) K) []T {
	seen := make(map[K]bool)
	result := make([]T, 0)
	for _, v := range slice {
		key := keyFn(v)
		if !seen[key] {
			seen[key] = true
			result = append(result, v)
		}
	}
	return result
}

// GroupBy groups elements by a key function.
func GroupBy[T any, K comparable](slice []T, keyFn func(T) K) map[K][]T {
	result := make(map[K][]T)
	for _, v := range slice {
		key := keyFn(v)
		result[key] = append(result[key], v)
	}
	return result
}

// Sort sorts a slice in ascending order.
func Sort[T cmp.Ordered](slice []T) {
	for i := 0; i < len(slice)-1; i++ {
		for j := i + 1; j < len(slice); j++ {
			if slice[i] > slice[j] {
				slice[i], slice[j] = slice[j], slice[i]
			}
		}
	}
}

// SortBy sorts a slice by a key function.
func SortBy[T any, K cmp.Ordered](slice []T, keyFn func(T) K) {
	for i := 0; i < len(slice)-1; i++ {
		for j := i + 1; j < len(slice); j++ {
			if keyFn(slice[i]) > keyFn(slice[j]) {
				slice[i], slice[j] = slice[j], slice[i]
			}
		}
	}
}

// Flatten flattens a slice of slices into a single slice.
func Flatten[T any](slice [][]T) []T {
	result := make([]T, 0)
	for _, s := range slice {
		result = append(result, s...)
	}
	return result
}

// Take takes the first n elements from a slice.
func Take[T any](slice []T, n int) []T {
	if n >= len(slice) {
		return slice
	}
	return slice[:n]
}

// Drop drops the first n elements from a slice.
func Drop[T any](slice []T, n int) []T {
	if n >= len(slice) {
		return []T{}
	}
	return slice[n:]
}

// Slice slices a slice from start to end (exclusive).
func Slice[T any](slice []T, start, end int) []T {
	if start < 0 {
		start = 0
	}
	if end > len(slice) {
		end = len(slice)
	}
	return slice[start:end]
}

// Reverse reverses a slice in place.
func Reverse[T any](slice []T) {
	for i, j := 0, len(slice)-1; i < j; i, j = i+1, j-1 {
		slice[i], slice[j] = slice[j], slice[i]
	}
}

// Concat concatenates multiple slices.
func Concat[T any](slices ...[]T) []T {
	totalLen := 0
	for _, s := range slices {
		totalLen += len(s)
	}
	result := make([]T, 0, totalLen)
	for _, s := range slices {
		result = append(result, s...)
	}
	return result
}

// Join joins a slice of elements with a separator.
func Join[T any](slice []T, sep string) string {
	if len(slice) == 0 {
		return ""
	}

	result := fmt.Sprintf("%v", slice[0])
	for _, v := range slice[1:] {
		result += sep + fmt.Sprintf("%v", v)
	}
	return result
}
