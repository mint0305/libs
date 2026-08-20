package featureflag

import "context"

// Provider determines whether feature flags are enabled.
type Provider interface {
	IsEnabled(ctx context.Context, flag string, defaultValue bool) bool
}

type contextKey string

const flagsKey contextKey = "feature_flags"

// FlagsFromContext returns the provider stored in context by middleware.
func FlagsFromContext(ctx context.Context) Provider {
	if p, ok := ctx.Value(flagsKey).(Provider); ok {
		return p
	}
	return nil
}
