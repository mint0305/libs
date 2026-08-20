package sys

import (
	"net/http"
	"net/url"
	"os"
	"testing"
)

func TestDisableHTTPProxyClearsProxyEnvironmentAndDefaultTransport(t *testing.T) {
	t.Setenv("HTTP_PROXY", "http://proxy.example:8080")
	t.Setenv("HTTPS_PROXY", "http://proxy.example:8443")
	t.Setenv("ALL_PROXY", "socks5://127.0.0.1:7890")
	t.Setenv("http_proxy", "http://proxy.example:8080")
	t.Setenv("https_proxy", "http://proxy.example:8443")
	t.Setenv("all_proxy", "socks5://127.0.0.1:7890")
	t.Setenv("NO_PROXY", "")
	t.Setenv("no_proxy", "")

	transport, ok := http.DefaultTransport.(*http.Transport)
	if !ok {
		t.Fatalf("http.DefaultTransport = %T, want *http.Transport", http.DefaultTransport)
	}
	originalProxy := transport.Proxy
	t.Cleanup(func() {
		transport.Proxy = originalProxy
	})
	transport.Proxy = func(*http.Request) (*url.URL, error) {
		return nil, nil
	}

	DisableHTTPProxy()

	if got := os.Getenv("HTTP_PROXY"); got != "" {
		t.Fatalf("HTTP_PROXY = %q, want empty", got)
	}
	if got := os.Getenv("HTTPS_PROXY"); got != "" {
		t.Fatalf("HTTPS_PROXY = %q, want empty", got)
	}
	if got := os.Getenv("ALL_PROXY"); got != "" {
		t.Fatalf("ALL_PROXY = %q, want empty", got)
	}
	if got := os.Getenv("http_proxy"); got != "" {
		t.Fatalf("http_proxy = %q, want empty", got)
	}
	if got := os.Getenv("https_proxy"); got != "" {
		t.Fatalf("https_proxy = %q, want empty", got)
	}
	if got := os.Getenv("all_proxy"); got != "" {
		t.Fatalf("all_proxy = %q, want empty", got)
	}
	if got := os.Getenv("NO_PROXY"); got != "*" {
		t.Fatalf("NO_PROXY = %q, want *", got)
	}
	if got := os.Getenv("no_proxy"); got != "*" {
		t.Fatalf("no_proxy = %q, want *", got)
	}
	if transport.Proxy != nil {
		t.Fatal("transport.Proxy is non-nil, want nil")
	}
}
