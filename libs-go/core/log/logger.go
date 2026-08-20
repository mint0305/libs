package log

import (
	"context"
	"sync"
)

// Field is a structured key-value pair attached to a log entry.
type Field struct {
	Key   string
	Value any
}

// Logger defines a framework-agnostic logging interface.
type Logger interface {
	Debug(msg string, fields ...Field)
	Info(msg string, fields ...Field)
	Warn(msg string, fields ...Field)
	Error(err error, msg string, fields ...Field)

	With(fields ...Field) Logger
	WithName(name string) Logger
	V(level int) Logger
}

type contextKey struct{}

var (
	defaultMu     sync.RWMutex
	defaultLogger Logger = NewZap(ZapOptions{})
)

// L returns the process-level default logger.
func L() Logger {
	defaultMu.RLock()
	defer defaultMu.RUnlock()
	if defaultLogger == nil {
		return Noop()
	}
	return defaultLogger
}

// SetDefault replaces the process-level default logger.
func SetDefault(logger Logger) {
	if logger == nil {
		logger = Noop()
	}
	defaultMu.Lock()
	defaultLogger = logger
	defaultMu.Unlock()
}

// IntoContext stores logger in context.
func IntoContext(ctx context.Context, logger Logger) context.Context {
	if ctx == nil {
		ctx = context.Background()
	}
	if logger == nil {
		logger = L()
	}
	return context.WithValue(ctx, contextKey{}, logger)
}

// FromContext returns logger from context or process default logger.
func FromContext(ctx context.Context) Logger {
	if ctx == nil {
		return L()
	}
	logger, ok := ctx.Value(contextKey{}).(Logger)
	if !ok || logger == nil {
		return L()
	}
	return logger
}
