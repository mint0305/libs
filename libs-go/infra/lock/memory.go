package lock

import (
	"context"
	"sync"
	"time"
)

type memLock struct {
	expiresAt time.Time
}

// MemoryLocker is an in-process locker for dev/test.
type MemoryLocker struct {
	mu    sync.Mutex
	locks map[string]memLock
}

func NewMemoryLocker() *MemoryLocker {
	return &MemoryLocker{locks: make(map[string]memLock)}
}

func (l *MemoryLocker) Acquire(_ context.Context, key string, ttl time.Duration) (Release, error) {
	l.mu.Lock()
	defer l.mu.Unlock()

	if existing, ok := l.locks[key]; ok && time.Now().Before(existing.expiresAt) {
		return nil, ErrLocked
	}

	l.locks[key] = memLock{expiresAt: time.Now().Add(ttl)}
	return func() {
		l.mu.Lock()
		defer l.mu.Unlock()
		delete(l.locks, key)
	}, nil
}
