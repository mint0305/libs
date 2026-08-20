package i18n

import (
	"context"
	"strings"

	"github.com/gin-gonic/gin"
)

// Middleware resolves the locale from request and injects it into context.
// Resolution order: query param `lang` → cookie `lang` → Accept-Language header → "en".
func Middleware(translator Translator) gin.HandlerFunc {
	return func(c *gin.Context) {
		locale := resolveLocale(c)
		ctx := context.WithValue(c.Request.Context(), localeKey, locale)
		c.Request = c.Request.WithContext(ctx)
		c.Set("locale", locale)
		c.Next()
	}
}

func resolveLocale(c *gin.Context) string {
	if lang := c.Query("lang"); lang != "" {
		return lang
	}
	if lang, err := c.Cookie("lang"); err == nil && lang != "" {
		return lang
	}
	if al := c.GetHeader("Accept-Language"); al != "" {
		parts := strings.SplitN(al, ",", 2)
		locale := strings.SplitN(strings.TrimSpace(parts[0]), ";", 2)[0]
		if locale != "" {
			return locale
		}
	}
	return "en"
}
