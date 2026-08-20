package sys

import (
	"net/http"
	"os"
)

// DisableHTTPProxy disables HTTP/HTTPS proxy settings for the current process.
// This is useful for internal services that should not route through corporate proxies.
// It clears the standard proxy environment variables and removes any proxy from the
// default HTTP transport.
func DisableHTTPProxy() {
	os.Setenv("HTTP_PROXY", "")
	os.Setenv("HTTPS_PROXY", "")
	os.Setenv("ALL_PROXY", "")
	os.Setenv("http_proxy", "")
	os.Setenv("https_proxy", "")
	os.Setenv("all_proxy", "")
	os.Setenv("NO_PROXY", "*")
	os.Setenv("no_proxy", "*")

	if transport, ok := http.DefaultTransport.(*http.Transport); ok {
		transport.Proxy = nil
	}
}
