package cache

import (
	"context"
	"fmt"
	"time"
)

// ErrNotFound is returned when a key does not exist in the cache.
var ErrNotFound = fmt.Errorf("cache: key not found")

// Cache is the interface for key-value caching.
type Cache interface {
	Get(ctx context.Context, key string) (string, error)
	Set(ctx context.Context, key, value string, ttl time.Duration) error
	Delete(ctx context.Context, key string) error
	Exists(ctx context.Context, key string) (bool, error)
}
