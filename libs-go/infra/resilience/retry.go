package resilience

import (
	"context"
	"fmt"
	"math"
	"math/rand"
	"time"
)

// RetryConfig controls retry behavior.
type RetryConfig struct {
	Attempts int
	Backoff  time.Duration
	Jitter   time.Duration
}

// WithRetry retries fn up to config.Attempts times with exponential backoff.
func WithRetry(ctx context.Context, fn func(ctx context.Context) error, config RetryConfig) error {
	if config.Attempts <= 0 {
		config.Attempts = 1
	}

	var lastErr error
	for attempt := 0; attempt < config.Attempts; attempt++ {
		if err := ctx.Err(); err != nil {
			return err
		}

		lastErr = fn(ctx)
		if lastErr == nil {
			return nil
		}

		if attempt < config.Attempts-1 {
			backoff := time.Duration(float64(config.Backoff) * math.Pow(2, float64(attempt)))
			if config.Jitter > 0 {
				backoff += time.Duration(rand.Int63n(int64(config.Jitter)))
			}

			select {
			case <-ctx.Done():
				return ctx.Err()
			case <-time.After(backoff):
			}
		}
	}

	return fmt.Errorf("all %d attempts failed: %w", config.Attempts, lastErr)
}
