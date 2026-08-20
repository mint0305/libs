package i18n

import "context"

// Translator resolves message keys to localized strings.
type Translator interface {
	T(key, locale string, args ...interface{}) string
}

type contextKey string

const localeKey contextKey = "locale"

// LocaleFromContext returns the locale set by middleware.
func LocaleFromContext(ctx context.Context) string {
	if l, ok := ctx.Value(localeKey).(string); ok {
		return l
	}
	return "en"
}
