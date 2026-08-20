package ratelimit

import (
	"context"
	"sync"
	"time"
)

type bucket struct {
	tokens   float64
	max      float64
	rate     float64
	lastFill time.Time
}

// TokenBucket is an in-memory per-key rate limiter.
type TokenBucket struct {
	mu      sync.Mutex
	buckets map[string]*bucket
	max     float64
	rate    float64
}

// NewTokenBucket creates a limiter with max tokens and refill rate (tokens/sec).
func NewTokenBucket(maxTokens float64, refillRate float64) *TokenBucket {
	return &TokenBucket{
		buckets: make(map[string]*bucket),
		max:     maxTokens,
		rate:    refillRate,
	}
}

func (tb *TokenBucket) Allow(_ context.Context, key string) bool {
	tb.mu.Lock()
	defer tb.mu.Unlock()

	b, ok := tb.buckets[key]
	if !ok {
		b = &bucket{tokens: tb.max, max: tb.max, rate: tb.rate, lastFill: time.Now()}
		tb.buckets[key] = b
	}

	now := time.Now()
	elapsed := now.Sub(b.lastFill).Seconds()
	b.tokens += elapsed * b.rate
	if b.tokens > b.max {
		b.tokens = b.max
	}
	b.lastFill = now

	if b.tokens >= 1 {
		b.tokens--
		return true
	}
	return false
}
