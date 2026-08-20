package web

import (
	"net/http"
	"os"
	"testing"
	"time"
)

func TestRunHTTPServer_ShutdownOnSignal(t *testing.T) {
	sigCh := make(chan os.Signal, 1)
	srv := &http.Server{
		Addr:    "127.0.0.1:0",
		Handler: http.NewServeMux(),
	}

	done := make(chan error, 1)
	go func() {
		done <- RunHTTPServer(srv, RunOptions{
			ShutdownTimeout: 2 * time.Second,
			SignalChan:      sigCh,
		})
	}()

	time.Sleep(100 * time.Millisecond)
	sigCh <- os.Interrupt

	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("expected nil error, got %v", err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("timeout waiting for server shutdown")
	}
}

func TestRunHTTPServer_ReturnsListenError(t *testing.T) {
	srv := &http.Server{
		Addr:    "bad-addr",
		Handler: http.NewServeMux(),
	}

	err := RunHTTPServer(srv, RunOptions{
		ShutdownTimeout: 1 * time.Second,
		SignalChan:      make(chan os.Signal, 1),
	})
	if err == nil {
		t.Fatal("expected listen error, got nil")
	}
}
