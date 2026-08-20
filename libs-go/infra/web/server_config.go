package web

// ServerConfig holds HTTP server settings shared by Go services.
type ServerConfig struct {
	Port           int
	AllowedOrigins []string
	TLSSkipVerify  bool
}
