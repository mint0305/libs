package ratelimit

import "context"

// Limiter controls request rates by key.
type Limiter interface {
	Allow(ctx context.Context, key string) bool
}
