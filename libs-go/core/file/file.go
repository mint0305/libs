package file

import (
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

// ReadFileToString reads the entire content of a file into a string.
func ReadFileToString(filePath string) (string, error) {
	content, err := os.ReadFile(filePath)
	if err != nil {
		return "", fmt.Errorf("failed to read file %s: %w", filePath, err)
	}
	return string(content), nil
}

// WriteContentToFile writes a string to a file.
// If the directory does not exist, it will be created automatically.
func WriteContentToFile(content, path string) error {
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create directory %s: %w", dir, err)
	}

	err := os.WriteFile(path, []byte(content), 0644)
	if err != nil {
		return fmt.Errorf("failed to write file %s: %w", path, err)
	}
	return nil
}

// PathExists checks if a path exists.
func PathExists(path string) bool {
	_, err := os.Stat(path)
	return !os.IsNotExist(err)
}

// FilenameOfPath extracts the file name from a path.
func FilenameOfPath(pathStr string) (string, error) {
	_, f := filepath.Split(pathStr)
	if f == "" {
		return "", fmt.Errorf("cannot parse filename from path: %s", pathStr)
	}
	return f, nil
}

// FileSize returns the size of a file in bytes.
func FileSize(path string) (int64, error) {
	info, err := os.Stat(path)
	if err != nil {
		return 0, fmt.Errorf("failed to get file info for %s: %w", path, err)
	}
	return info.Size(), nil
}

// FileExtension returns the extension of a file (including the dot).
func FileExtension(path string) (string, error) {
	_, f := filepath.Split(path)
	ext := filepath.Ext(f)
	if ext == "" {
		return "", fmt.Errorf("no extension found for file: %s", path)
	}
	return ext, nil
}

// FileExists checks if a file exists and is actually a file (not a directory).
func FileExists(path string) (bool, error) {
	info, err := os.Stat(path)
	if err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, fmt.Errorf("failed to stat file %s: %w", path, err)
	}
	return !info.IsDir(), nil
}

// DirectoryExists checks if a directory exists.
func DirectoryExists(path string) (bool, error) {
	info, err := os.Stat(path)
	if err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, fmt.Errorf("failed to stat directory %s: %w", path, err)
	}
	return info.IsDir(), nil
}

// CreateDirectories creates directories recursively.
func CreateDirectories(path string) error {
	err := os.MkdirAll(path, 0755)
	if err != nil {
		return fmt.Errorf("failed to create directories %s: %w", path, err)
	}
	return nil
}

// DeleteFile deletes a file.
func DeleteFile(path string) error {
	if _, err := os.Stat(path); err == nil {
		if err := os.Remove(path); err != nil {
			return fmt.Errorf("failed to delete file %s: %w", path, err)
		}
	}
	return nil
}

// CopyFile copies a file from source to destination.
func CopyFile(src, dst string) error {
	sourceFile, err := os.Open(src)
	if err != nil {
		return fmt.Errorf("failed to open source file %s: %w", src, err)
	}
	defer sourceFile.Close()

	destinationFile, err := os.Create(dst)
	if err != nil {
		return fmt.Errorf("failed to create destination file %s: %w", dst, err)
	}
	defer destinationFile.Close()

	_, err = io.Copy(destinationFile, sourceFile)
	if err != nil {
		return fmt.Errorf("failed to copy file from %s to %s: %w", src, dst, err)
	}

	return nil
}

// MoveFile moves a file from source to destination.
func MoveFile(src, dst string) error {
	if err := CopyFile(src, dst); err != nil {
		return fmt.Errorf("failed to copy file: %w", err)
	}
	if err := DeleteFile(src); err != nil {
		return fmt.Errorf("failed to delete source file: %w", err)
	}
	return nil
}

// RemoveFile removes a file.
func RemoveFile(path string) error {
	return os.Remove(path)
}

// ReadLines reads a file and returns its lines.
func ReadLines(filePath string) ([]string, error) {
	content, err := ReadFileToString(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to read file: %w", err)
	}

	lines := strings.Split(strings.TrimSpace(content), "\n")
	return lines, nil
}

// WriteLines writes lines to a file.
func WriteLines(lines []string, filePath string) error {
	content := strings.Join(lines, "\n")
	return WriteContentToFile(content, filePath)
}

// AppendToFile appends content to a file.
func AppendToFile(content, filePath string) error {
	f, err := os.OpenFile(filePath, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	if err != nil {
		return fmt.Errorf("failed to open file for appending %s: %w", filePath, err)
	}
	defer f.Close()

	_, err = f.WriteString(content)
	if err != nil {
		return fmt.Errorf("failed to append to file %s: %w", filePath, err)
	}

	return nil
}

// ListFiles lists all files in a directory (non-recursive).
func ListFiles(directory string) ([]string, error) {
	entries, err := os.ReadDir(directory)
	if err != nil {
		return nil, fmt.Errorf("failed to read directory %s: %w", directory, err)
	}

	files := make([]string, 0, len(entries))
	for _, entry := range entries {
		if !entry.IsDir() {
			files = append(files, entry.Name())
		}
	}

	return files, nil
}

// ListDirectories lists all directories in a directory (non-recursive).
func ListDirectories(directory string) ([]string, error) {
	entries, err := os.ReadDir(directory)
	if err != nil {
		return nil, fmt.Errorf("failed to read directory %s: %w", directory, err)
	}

	dirs := make([]string, 0, len(entries))
	for _, entry := range entries {
		if entry.IsDir() {
			dirs = append(dirs, entry.Name())
		}
	}

	return dirs, nil
}

// SearchFiles searches for files with a specific extension in a directory (non-recursive).
func SearchFiles(directory, extension string) ([]string, error) {
	entries, err := os.ReadDir(directory)
	if err != nil {
		return nil, fmt.Errorf("failed to read directory %s: %w", directory, err)
	}

	files := make([]string, 0, len(entries))
	for _, entry := range entries {
		if !entry.IsDir() && strings.HasSuffix(entry.Name(), extension) {
			files = append(files, entry.Name())
		}
	}

	return files, nil
}

// ExtractParentDir extracts the parent directory of the given path.
func ExtractParentDir(path string) (string, error) {
	absPath, err := filepath.Abs(path)
	if err != nil {
		return "", fmt.Errorf("failed to resolve absolute path for %s: %w", path, err)
	}
	return filepath.Dir(absPath), nil
}

// ExtractFileName extracts the file name from the given URL or path.
func ExtractFileName(url string) (string, error) {
	lastSlashIndex := strings.LastIndex(url, "/")
	if lastSlashIndex == -1 {
		return "", fmt.Errorf("invalid URL format: %s", url)
	}
	return url[lastSlashIndex+1:], nil
}

// ReplaceSelf replaces the current executable with a new file.
func ReplaceSelf(newPath string) error {
	currentExe, err := os.Executable()
	if err != nil {
		return fmt.Errorf("failed to get current executable path: %w", err)
	}

	if _, err := os.Stat(newPath); os.IsNotExist(err) {
		return fmt.Errorf("new file does not exist: %s", newPath)
	}

	if err := os.Rename(newPath, currentExe); err != nil {
		return fmt.Errorf("failed to replace executable: %w", err)
	}

	return nil
}
