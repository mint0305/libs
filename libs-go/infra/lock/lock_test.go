package lock

import (
	"context"
	"testing"
	"time"
)

func TestMemoryLockerAcquireAndRelease(t *testing.T) {
	l := NewMemoryLocker()
	ctx := context.Background()

	release, err := l.Acquire(ctx, "res-1", time.Second)
	if err != nil {
		t.Fatal(err)
	}

	_, err = l.Acquire(ctx, "res-1", time.Second)
	if err != ErrLocked {
		t.Fatalf("expected ErrLocked, got %v", err)
	}

	release()
	_, err = l.Acquire(ctx, "res-1", time.Second)
	if err != nil {
		t.Fatalf("expected success after release, got %v", err)
	}
}

func TestMemoryLockerTTLExpiry(t *testing.T) {
	l := NewMemoryLocker()
	ctx := context.Background()

	_, err := l.Acquire(ctx, "res-2", 10*time.Millisecond)
	if err != nil {
		t.Fatal(err)
	}

	time.Sleep(20 * time.Millisecond)
	_, err = l.Acquire(ctx, "res-2", time.Second)
	if err != nil {
		t.Fatalf("expected success after TTL, got %v", err)
	}
}
