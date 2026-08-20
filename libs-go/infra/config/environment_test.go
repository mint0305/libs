package config

import (
	"testing"
)

func TestEnvironment_ScalarGetters(t *testing.T) {
	env := newEnvironment(map[string]interface{}{
		"server": map[string]interface{}{
			"port":            9090,
			"tls-skip-verify": true,
			"name":            "my-svc",
		},
	})

	if got := env.Int("server.port", 8080); got != 9090 {
		t.Fatalf("Int: got %d, want 9090", got)
	}
	if got := env.Bool("server.tls-skip-verify", false); !got {
		t.Fatal("Bool: expected true")
	}
	if got := env.String("server.name", ""); got != "my-svc" {
		t.Fatalf("String: got %q, want \"my-svc\"", got)
	}
	// missing path returns default
	if got := env.Int("server.timeout", 30); got != 30 {
		t.Fatalf("Int default: got %d, want 30", got)
	}
}

func TestEnvironment_StringsGetter(t *testing.T) {
	env := newEnvironment(map[string]interface{}{
		"server": map[string]interface{}{
			"allowed-origins": []interface{}{"http://localhost:5174", "http://localhost:3000"},
		},
	})

	origins := env.Strings("server.allowed-origins", nil)
	if len(origins) != 2 || origins[0] != "http://localhost:5174" {
		t.Fatalf("Strings: got %v", origins)
	}
	// missing path returns default
	def := []string{"http://default"}
	if got := env.Strings("server.cors", def); len(got) != 1 || got[0] != "http://default" {
		t.Fatalf("Strings default: got %v", got)
	}
}

func TestEnvironment_Has(t *testing.T) {
	env := newEnvironment(map[string]interface{}{
		"loki": map[string]interface{}{
			"enable-cache": false,
		},
	})

	if !env.Has("loki.enable-cache") {
		t.Fatal("Has: expected true for explicitly set false value")
	}
	if env.Has("loki.missing-key") {
		t.Fatal("Has: expected false for missing key")
	}
}

func TestEnvironment_Bind(t *testing.T) {
	type Cluster struct {
		Name string `yaml:"name"`
		URL  string `yaml:"url"`
	}

	env := newEnvironment(map[string]interface{}{
		"loki": map[string]interface{}{
			"clusters": []interface{}{
				map[string]interface{}{"name": "k3s", "url": "http://loki:3100"},
			},
		},
	})

	var clusters []Cluster
	if err := env.Bind("loki.clusters", &clusters); err != nil {
		t.Fatalf("Bind() error = %v", err)
	}
	if len(clusters) != 1 || clusters[0].Name != "k3s" || clusters[0].URL != "http://loki:3100" {
		t.Fatalf("Bind: unexpected result %+v", clusters)
	}
}

func TestEnvironment_Bind_MissingPath_NoError(t *testing.T) {
	env := newEnvironment(nil)
	var target []string
	if err := env.Bind("nonexistent.path", &target); err != nil {
		t.Fatalf("Bind missing path: expected nil error, got %v", err)
	}
	if target != nil {
		t.Fatalf("Bind missing path: target should remain nil")
	}
}

func TestEnvironment_Bind_EmptyPath_BindsRoot(t *testing.T) {
	type Server struct {
		Port int `yaml:"port"`
	}
	type Cfg struct {
		Server Server `yaml:"server"`
	}

	env := newEnvironment(map[string]interface{}{
		"server": map[string]interface{}{
			"port": 9090,
		},
	})

	var cfg Cfg
	if err := env.Bind("", &cfg); err != nil {
		t.Fatalf("Bind root error = %v", err)
	}
	if cfg.Server.Port != 9090 {
		t.Fatalf("Bind root: got %d, want 9090", cfg.Server.Port)
	}
}

func TestEnvironment_EnvVarOverride(t *testing.T) {
	t.Setenv("SERVER_PORT", "7070")
	t.Setenv("SERVER_TLS_SKIP_VERIFY", "true")

	env := newEnvironment(map[string]interface{}{
		"server": map[string]interface{}{
			"port":            8080,
			"tls-skip-verify": false,
		},
	})

	if got := env.Int("server.port", 8080); got != 7070 {
		t.Fatalf("Int env override: got %d, want 7070", got)
	}
	if got := env.Bool("server.tls-skip-verify", false); !got {
		t.Fatal("Bool env override: expected true")
	}
}

func TestDeepMergeMaps_ProfileWinsForScalarsAndLists(t *testing.T) {
	base := map[string]interface{}{
		"server": map[string]interface{}{
			"port":    8080,
			"origins": []interface{}{"http://base"},
		},
		"app": map[string]interface{}{"name": "svc"},
	}
	override := map[string]interface{}{
		"server": map[string]interface{}{
			"port":    9090,
			"origins": []interface{}{"http://override"},
		},
	}

	merged := deepMergeMaps(base, override)

	srvMap := merged["server"].(map[string]interface{})
	if srvMap["port"] != 9090 {
		t.Fatalf("port: got %v, want 9090", srvMap["port"])
	}
	origins := srvMap["origins"].([]interface{})
	if len(origins) != 1 || origins[0] != "http://override" {
		t.Fatalf("origins: got %v, want [http://override]", origins)
	}
	// base-only key retained
	appMap := merged["app"].(map[string]interface{})
	if appMap["name"] != "svc" {
		t.Fatalf("app.name: got %v, want \"svc\"", appMap["name"])
	}
}
