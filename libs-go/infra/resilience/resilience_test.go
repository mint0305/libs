package resilience

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestWithRetrySucceedsFirstAttempt(t *testing.T) {
	calls := 0
	err := WithRetry(context.Background(), func(ctx context.Context) error {
		calls++
		return nil
	}, RetryConfig{Attempts: 3, Backoff: time.Millisecond})

	if err != nil {
		t.Fatal(err)
	}
	if calls != 1 {
		t.Fatalf("expected 1 call, got %d", calls)
	}
}

func TestWithRetrySucceedsAfterFailures(t *testing.T) {
	calls := 0
	err := WithRetry(context.Background(), func(ctx context.Context) error {
		calls++
		if calls < 3 {
			return errors.New("transient")
		}
		return nil
	}, RetryConfig{Attempts: 5, Backoff: time.Millisecond})

	if err != nil {
		t.Fatal(err)
	}
	if calls != 3 {
		t.Fatalf("expected 3 calls, got %d", calls)
	}
}

func TestWithRetryExhaustsAttempts(t *testing.T) {
	err := WithRetry(context.Background(), func(ctx context.Context) error {
		return errors.New("always fails")
	}, RetryConfig{Attempts: 3, Backoff: time.Millisecond})

	if err == nil {
		t.Fatal("expected error")
	}
}

func TestCircuitBreakerOpensAfterThreshold(t *testing.T) {
	cb := NewCircuitBreaker(CircuitBreakerConfig{Threshold: 3, Timeout: time.Second})
	ctx := context.Background()

	for i := 0; i < 3; i++ {
		_ = cb.Execute(ctx, func(ctx context.Context) error { return errors.New("fail") })
	}

	err := cb.Execute(ctx, func(ctx context.Context) error { return nil })
	if err == nil {
		t.Fatal("expected circuit breaker open error")
	}
}

func TestCircuitBreakerClosesOnSuccess(t *testing.T) {
	cb := NewCircuitBreaker(CircuitBreakerConfig{Threshold: 3, Timeout: time.Second})
	ctx := context.Background()

	_ = cb.Execute(ctx, func(ctx context.Context) error { return errors.New("fail") })
	_ = cb.Execute(ctx, func(ctx context.Context) error { return errors.New("fail") })
	_ = cb.Execute(ctx, func(ctx context.Context) error { return nil }) // resets

	err := cb.Execute(ctx, func(ctx context.Context) error { return nil })
	if err != nil {
		t.Fatalf("expected success after reset, got %v", err)
	}
}
