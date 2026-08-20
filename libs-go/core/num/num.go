package num

import (
	"fmt"
	"math"
	"regexp"
	"strconv"
)

// LeadingNumber extracts the leading numeric part of a string and returns it.
func LeadingNumber(s string) (int, error) {
	re := regexp.MustCompile(`^\d+`)
	match := re.FindString(s)
	if match == "" {
		return 0, fmt.Errorf("no leading number found in string")
	}
	num, err := strconv.Atoi(match)
	if err != nil {
		return 0, fmt.Errorf("error converting string to integer: %w", err)
	}
	return num, nil
}

// Round rounds a float64 value to the nearest integer.
func Round(f float64) int {
	if f < 0 {
		return int(f - 0.5)
	}
	return int(f + 0.5)
}

// RoundToPrecision rounds a float64 value to the specified precision.
func RoundToPrecision(f float64, precision int) float64 {
	pow := math.Pow(10, float64(precision))
	return math.Round(f*pow) / pow
}

// RoundTo2Decimal rounds a float64 value to 2 decimal places.
func RoundTo2Decimal(f float64) float64 {
	return RoundToPrecision(f, 2)
}

// Clamp clamps a value between min and max.
func Clamp(value, min, max float64) float64 {
	if value < min {
		return min
	}
	if value > max {
		return max
	}
	return value
}

// IsEven checks if a number is even.
func IsEven(n int) bool {
	return n%2 == 0
}

// IsOdd checks if a number is odd.
func IsOdd(n int) bool {
	return n%2 != 0
}

// GCD calculates the greatest common divisor of two integers.
func GCD(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return int(math.Abs(float64(a)))
}

// LCM calculates the least common multiple of two integers.
func LCM(a, b int) int {
	if a == 0 || b == 0 {
		return 0
	}
	return int(math.Abs(float64(a*b))) / GCD(a, b)
}
