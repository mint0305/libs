package sh_test

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"common.libs/core/sh"
)

func TestRunQuiet(t *testing.T) {
	result := sh.RunQuiet(shellBinary(t), shellArgs("echo hello")...)
	if result.IsError() {
		t.Fatalf("RunQuiet failed: %v", result.Error())
	}
	if strings.TrimSpace(result.Stdout) != "hello" {
		t.Fatalf("stdout = %q, want hello", result.Stdout)
	}
}

func TestRunWithDirAndEnv(t *testing.T) {
	dir := t.TempDir()
	result := sh.Shell(context.Background(), envAndPwdScript(), sh.Options{
		Dir:     dir,
		Env:     map[string]string{"SH_TEST_VALUE": "ok"},
		Capture: true,
	})
	if result.IsError() {
		t.Fatalf("Shell failed: %v", result.OutputError())
	}
	if !strings.Contains(result.Stdout, "ok") {
		t.Fatalf("stdout = %q, want env value", result.Stdout)
	}
	if !strings.Contains(filepath.ToSlash(result.Stdout), filepath.ToSlash(dir)) {
		t.Fatalf("stdout = %q, want working dir %q", result.Stdout, dir)
	}
}

func TestShellSupportsPipes(t *testing.T) {
	result := sh.ShellQuiet(pipeScript())
	if result.IsError() {
		t.Fatalf("ShellQuiet failed: %v", result.OutputError())
	}
	if strings.TrimSpace(result.Stdout) != "beta" {
		t.Fatalf("stdout = %q, want beta", result.Stdout)
	}
}

func TestCaptureFalseDoesNotStoreOutput(t *testing.T) {
	var stdout bytes.Buffer
	result := sh.Shell(context.Background(), "echo visible", sh.Options{
		Stdout: &stdout,
	})
	if result.IsError() {
		t.Fatalf("Shell failed: %v", result.OutputError())
	}
	if strings.TrimSpace(stdout.String()) != "visible" {
		t.Fatalf("writer stdout = %q, want visible", stdout.String())
	}
	if result.Stdout != "" {
		t.Fatalf("captured stdout = %q, want empty", result.Stdout)
	}
}

func TestFailedCommandPreservesExitCode(t *testing.T) {
	result := sh.ShellQuiet("exit 7")
	if !result.IsError() {
		t.Fatalf("expected error")
	}
	if result.ExitCode != 7 {
		t.Fatalf("exit code = %d, want 7", result.ExitCode)
	}
}

func TestTimeout(t *testing.T) {
	result := sh.Shell(context.Background(), sleepScript(), sh.Options{
		Timeout: 50 * time.Millisecond,
		Capture: true,
	})
	if !result.IsError() {
		t.Fatalf("expected timeout error")
	}
	if result.ExitCode != -1 {
		t.Fatalf("exit code = %d, want -1", result.ExitCode)
	}
}

func TestNewOutput(t *testing.T) {
	out := sh.NewOutput("key: value\nother: thing")
	got, err := out.GetValue("key")
	if err != nil {
		t.Fatalf("GetValue failed: %v", err)
	}
	if got != "value" {
		t.Fatalf("got %q, want value", got)
	}
}

func TestOutputParsingErrors(t *testing.T) {
	if _, err := sh.NewOutput("key only").GetValue("key"); err == nil {
		t.Fatalf("expected delimiter error")
	}
	if _, err := sh.NewOutput("key one").GetColumn("key", 3); err == nil {
		t.Fatalf("expected column error")
	}
	if _, err := sh.NewOutput("key: one\nkey: two").GetValue("key"); err == nil {
		t.Fatalf("expected multi-line error")
	}
}

func shellBinary(t *testing.T) string {
	t.Helper()
	if runtime.GOOS == "windows" {
		return "powershell"
	}
	return "bash"
}

func shellArgs(script string) []string {
	if runtime.GOOS == "windows" {
		return []string{"-NoProfile", "-Command", script}
	}
	return []string{"-c", script}
}

func envAndPwdScript() string {
	if runtime.GOOS == "windows" {
		return "Write-Output $env:SH_TEST_VALUE; Get-Location"
	}
	return "printf '%s\n%s\n' \"$SH_TEST_VALUE\" \"$PWD\""
}

func sleepScript() string {
	if runtime.GOOS == "windows" {
		return "Start-Sleep -Seconds 2"
	}
	return "sleep 2"
}

func pipeScript() string {
	if runtime.GOOS == "windows" {
		return "@('alpha','beta') | Select-String beta"
	}
	return "printf 'alpha\nbeta\n' | grep beta"
}

func TestMain(m *testing.M) {
	os.Exit(m.Run())
}
