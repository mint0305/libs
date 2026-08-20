package db_test

import (
	"testing"
)

func TestDBConfigStruct(t *testing.T) {
	cfg := db.DBConfig{Host: "localhost", Port: 5432}
	if cfg.Host != "localhost" {
		t.Fatalf("expected localhost, got %s", cfg.Host)
	}
}
