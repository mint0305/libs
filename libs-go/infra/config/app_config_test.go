package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadEnvironmentFromDir_BaseAndProfileMerge(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(DefaultProfileEnv, "dev")
	if err := os.WriteFile(filepath.Join(dir, "application.yaml"), []byte("server:\n  port: 8080\n  name: base\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(base) error = %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "application-dev.yaml"), []byte("server:\n  port: 9090\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(profile) error = %v", err)
	}

	env, err := LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  "application",
		Dir:      dir,
		Required: true,
	})
	if err != nil {
		t.Fatalf("LoadEnvironmentFromDir() error = %v", err)
	}
	if got := env.Int("server.port", 0); got != 9090 {
		t.Fatalf("server.port: got %d, want 9090", got)
	}
	if got := env.String("server.name", ""); got != "base" {
		t.Fatalf("server.name: got %q, want \"base\"", got)
	}
}

func TestLoadEnvironmentFromDir_RequiredMissingProfile(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(DefaultProfileEnv, "dev")
	_, err := LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  "application",
		Dir:      dir,
		Required: true,
	})
	if err == nil {
		t.Fatal("expected error when required profile file is missing")
	}
}

func TestLoadEnvironmentFromDir_NoProfileLoadsOnlyBase(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(DefaultProfileEnv, "")
	if err := os.WriteFile(filepath.Join(dir, "application.yaml"), []byte("server:\n  port: 8080\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(base) error = %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "application-dev.yaml"), []byte("server:\n  port: 9090\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(profile) error = %v", err)
	}

	env, err := LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  "application",
		Dir:      dir,
		Required: true,
	})
	if err != nil {
		t.Fatalf("LoadEnvironmentFromDir() error = %v", err)
	}
	if got := env.Int("server.port", 0); got != 8080 {
		t.Fatalf("server.port: got %d, want 8080", got)
	}
}

func TestLoadEnvironmentFromAppDir_UsesAPPConfigDir(t *testing.T) {
	cwd := t.TempDir()
	configDir := t.TempDir()
	t.Chdir(cwd)
	t.Setenv(DefaultProfileEnv, "")
	t.Setenv("APP_CONFIG_DIR", configDir)

	if err := os.WriteFile(filepath.Join(configDir, "dashboard-server.yaml"), []byte("app:\n  name: from-env-dir\n"), 0o644); err != nil {
		t.Fatalf("WriteFile() error = %v", err)
	}

	env, err := LoadEnvironmentFromAppDir("dashboard-server")
	if err != nil {
		t.Fatalf("LoadEnvironmentFromAppDir() error = %v", err)
	}
	if got := env.String("app.name", ""); got != "from-env-dir" {
		t.Fatalf("app.name: got %q, want from-env-dir", got)
	}
}

func TestLoadEnvironmentFromDir_SpringProfilesActive(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(DefaultProfileEnv, "")
	base := "spring:\n  profiles:\n    active: dev\nserver:\n  port: 8080\n"
	if err := os.WriteFile(filepath.Join(dir, "myapp.yaml"), []byte(base), 0o644); err != nil {
		t.Fatalf("WriteFile(base) error = %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "myapp-dev.yaml"), []byte("server:\n  port: 9090\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(profile) error = %v", err)
	}

	env, err := LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  "myapp",
		Dir:      dir,
		Required: true,
	})
	if err != nil {
		t.Fatalf("LoadEnvironmentFromDir() error = %v", err)
	}
	if got := env.Int("server.port", 0); got != 9090 {
		t.Fatalf("server.port: got %d, want 9090 (profile from spring.profiles.active)", got)
	}
}

func TestLoadEnvironmentFromDir_EnvVarOverridesSpringProfilesActive(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(DefaultProfileEnv, "prod")
	base := "spring:\n  profiles:\n    active: dev\nserver:\n  port: 8080\n"
	if err := os.WriteFile(filepath.Join(dir, "myapp.yaml"), []byte(base), 0o644); err != nil {
		t.Fatalf("WriteFile(base) error = %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "myapp-prod.yaml"), []byte("server:\n  port: 7070\n"), 0o644); err != nil {
		t.Fatalf("WriteFile(profile) error = %v", err)
	}

	env, err := LoadEnvironmentFromDir(DirectoryConfigOptions{
		AppName:  "myapp",
		Dir:      dir,
		Required: true,
	})
	if err != nil {
		t.Fatalf("LoadEnvironmentFromDir() error = %v", err)
	}
	if got := env.Int("server.port", 0); got != 7070 {
		t.Fatalf("server.port: got %d, want 7070 (env var overrides spring.profiles.active)", got)
	}
}
