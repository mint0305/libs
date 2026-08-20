package web

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

// RunOptions configures shared HTTP server lifecycle behavior.
type RunOptions struct {
	ShutdownTimeout time.Duration
	Signals         []os.Signal
	SignalChan      <-chan os.Signal
}

// RunHTTPServer starts the server and performs graceful shutdown on signal.
func RunHTTPServer(srv *http.Server, opts RunOptions) error {
	if srv == nil {
		return fmt.Errorf("http server is nil")
	}

	timeout := opts.ShutdownTimeout
	if timeout <= 0 {
		timeout = 30 * time.Second
	}

	sigCh := opts.SignalChan
	stopNotify := func() {}
	if sigCh == nil {
		internalSigCh := make(chan os.Signal, 1)
		signals := opts.Signals
		if len(signals) == 0 {
			signals = []os.Signal{syscall.SIGINT, syscall.SIGTERM}
		}
		signal.Notify(internalSigCh, signals...)
		sigCh = internalSigCh
		stopNotify = func() { signal.Stop(internalSigCh) }
	}
	defer stopNotify()

	errCh := make(chan error, 1)
	go func() {
		err := srv.ListenAndServe()
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
			return
		}
		errCh <- nil
	}()

	select {
	case err := <-errCh:
		return err
	case <-sigCh:
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err
	}

	return <-errCh
}
