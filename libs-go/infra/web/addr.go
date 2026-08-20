package web

import (
	"fmt"
	"os"
)

// AddrFromPort formats an HTTP listen address from a numeric port.
func AddrFromPort(port int) string {
	return fmt.Sprintf(":%d", port)
}

// AddrFromEnvOrDefault returns :<envPort> when present, otherwise :<defaultPort>.
func AddrFromEnvOrDefault(envKey string, defaultPort int) string {
	if port := os.Getenv(envKey); port != "" {
		return ":" + port
	}
	return AddrFromPort(defaultPort)
}
