package file_test

import (
	"os"
	"path/filepath"
	"testing"
)

func TestWriteAndReadFile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "sub", "test.txt")
	if err := file.WriteContentToFile("hello", path); err != nil {
		t.Fatalf("WriteContentToFile failed: %v", err)
	}
	got, err := file.ReadFileToString(path)
	if err != nil {
		t.Fatalf("ReadFileToString failed: %v", err)
	}
	if got != "hello" {
		t.Fatalf("expected 'hello', got '%s'", got)
	}
}

func TestPathExists(t *testing.T) {
	dir := t.TempDir()
	if !file.PathExists(dir) {
		t.Fatal("PathExists should return true for existing dir")
	}
	if file.PathExists(filepath.Join(dir, "nonexistent")) {
		t.Fatal("PathExists should return false for nonexistent path")
	}
}

func TestDeleteFile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "f.txt")
	os.WriteFile(path, []byte("x"), 0644)
	if err := file.DeleteFile(path); err != nil {
		t.Fatalf("DeleteFile failed: %v", err)
	}
	if file.PathExists(path) {
		t.Fatal("file should be deleted")
	}
}
