package lock

import (
	"context"
	"fmt"
	"time"
)

// Release releases a held lock.
type Release func()

// Locker provides distributed locking.
type Locker interface {
	Acquire(ctx context.Context, key string, ttl time.Duration) (Release, error)
}

// ErrLocked is returned when the lock is held by another owner.
var ErrLocked = fmt.Errorf("lock: resource is locked")
