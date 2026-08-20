package sh

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	osexec "os/exec"
	"runtime"
	"strings"
	"time"
)

// Options controls command execution.
type Options struct {
	Dir     string
	Env     map[string]string
	Stdin   io.Reader
	Stdout  io.Writer
	Stderr  io.Writer
	Timeout time.Duration
	Capture bool
}

// Result represents one command execution result.
type Result struct {
	Err      error
	ExitCode int
	Stdout   string
	Stderr   string
	Duration time.Duration
	Command  string
}

func (r Result) IsError() bool {
	return r.Err != nil
}

func (r Result) Error() error {
	return r.Err
}

func (r Result) OutputError() error {
	if r.Err == nil {
		return nil
	}
	msg := strings.TrimSpace(r.Stderr)
	if msg == "" {
		msg = strings.TrimSpace(r.Stdout)
	}
	if msg == "" {
		msg = r.Err.Error()
	}
	return fmt.Errorf("command failed (%s): %s", r.Command, msg)
}

// Run executes a command directly without shell expansion.
func Run(ctx context.Context, name string, args []string, opts Options) Result {
	return execute(ctx, commandSpec{
		display: strings.Join(append([]string{name}, args...), " "),
		build: func(ctx context.Context) *osexec.Cmd {
			return osexec.CommandContext(ctx, name, args...)
		},
	}, opts)
}

// Shell executes a script through the platform shell.
func Shell(ctx context.Context, script string, opts Options) Result {
	return execute(ctx, commandSpec{
		display: script,
		build: func(ctx context.Context) *osexec.Cmd {
			if runtime.GOOS == "windows" {
				return osexec.CommandContext(ctx, "powershell", "-NoProfile", "-Command", script)
			}
			return osexec.CommandContext(ctx, "bash", "-c", script)
		},
	}, opts)
}

func RunQuiet(name string, args ...string) Result {
	return Run(context.Background(), name, args, Options{Capture: true})
}

func RunPrint(name string, args ...string) Result {
	return Run(context.Background(), name, args, Options{
		Stdout:  os.Stdout,
		Stderr:  os.Stderr,
		Capture: true,
	})
}

func ShellQuiet(script string) Result {
	return Shell(context.Background(), script, Options{Capture: true})
}

func ShellPrint(script string) Result {
	fmt.Printf("Executing: %s\n", script)
	return Shell(context.Background(), script, Options{
		Stdout:  os.Stdout,
		Stderr:  os.Stderr,
		Capture: true,
	})
}

func CommandExists(name string) bool {
	_, err := osexec.LookPath(name)
	return err == nil
}

type commandSpec struct {
	display string
	build   func(context.Context) *osexec.Cmd
}

func execute(parent context.Context, spec commandSpec, opts Options) Result {
	if parent == nil {
		parent = context.Background()
	}

	ctx := parent
	cancel := func() {}
	if opts.Timeout > 0 {
		ctx, cancel = context.WithTimeout(parent, opts.Timeout)
	}
	defer cancel()

	start := time.Now()
	cmd := spec.build(ctx)
	cmd.Dir = opts.Dir
	if opts.Env != nil {
		cmd.Env = append(os.Environ(), mapToSlice(opts.Env)...)
	}
	if opts.Stdin != nil {
		cmd.Stdin = opts.Stdin
	}

	var stdoutBuf, stderrBuf bytes.Buffer
	cmd.Stdout = outputWriter(opts.Stdout, opts.Capture, &stdoutBuf)
	cmd.Stderr = outputWriter(opts.Stderr, opts.Capture, &stderrBuf)

	err := cmd.Run()
	duration := time.Since(start)

	exitCode := 0
	if err != nil {
		exitCode = -1
		var exitErr *osexec.ExitError
		if errors.As(err, &exitErr) {
			exitCode = exitErr.ExitCode()
		}
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			exitCode = -1
			err = fmt.Errorf("command timed out after %v: %w", opts.Timeout, ctx.Err())
		}
	}

	return Result{
		Err:      err,
		ExitCode: exitCode,
		Stdout:   stdoutBuf.String(),
		Stderr:   stderrBuf.String(),
		Duration: duration,
		Command:  spec.display,
	}
}

func outputWriter(dst io.Writer, capture bool, buf *bytes.Buffer) io.Writer {
	switch {
	case dst != nil && capture:
		return io.MultiWriter(dst, buf)
	case dst != nil:
		return dst
	case capture:
		return buf
	default:
		return io.Discard
	}
}

func mapToSlice(m map[string]string) []string {
	env := make([]string, 0, len(m))
	for key, value := range m {
		env = append(env, fmt.Sprintf("%s=%s", key, value))
	}
	return env
}
