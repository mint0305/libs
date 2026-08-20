package featureflag

import (
	"context"
	"sync"
)

// MemoryProvider uses an in-memory map for dev/test.
type MemoryProvider struct {
	mu    sync.RWMutex
	flags map[string]bool
}

func NewMemoryProvider(flags map[string]bool) *MemoryProvider {
	return &MemoryProvider{flags: flags}
}

func (p *MemoryProvider) IsEnabled(_ context.Context, flag string, defaultValue bool) bool {
	p.mu.RLock()
	defer p.mu.RUnlock()
	v, ok := p.flags[flag]
	if !ok {
		return defaultValue
	}
	return v
}

func (p *MemoryProvider) Set(flag string, enabled bool) {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.flags[flag] = enabled
}
