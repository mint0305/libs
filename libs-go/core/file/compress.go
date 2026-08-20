package file

import (
	"archive/tar"
	"archive/zip"
	"compress/gzip"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

// CompressTarGz compresses a directory or file into a .tar.gz archive.
func CompressTarGz(source, target string) error {
	f, err := os.Create(target)
	if err != nil {
		return fmt.Errorf("failed to create target file: %w", err)
	}
	defer f.Close()

	gw := gzip.NewWriter(f)
	defer gw.Close()

	tw := tar.NewWriter(gw)
	defer tw.Close()

	return filepath.Walk(source, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}

		header, err := tar.FileInfoHeader(info, info.Name())
		if err != nil {
			return fmt.Errorf("failed to create tar header: %w", err)
		}

		relPath, err := filepath.Rel(source, path)
		if err != nil {
			return fmt.Errorf("failed to get relative path: %w", err)
		}
		if relPath == "." {
			return nil
		}
		header.Name = relPath

		if err := tw.WriteHeader(header); err != nil {
			return fmt.Errorf("failed to write tar header: %w", err)
		}

		if !info.IsDir() {
			src, err := os.Open(path)
			if err != nil {
				return fmt.Errorf("failed to open file: %w", err)
			}
			defer src.Close()

			if _, err := io.Copy(tw, src); err != nil {
				return fmt.Errorf("failed to copy file content: %w", err)
			}
		}

		return nil
	})
}

// DecompressTarGz decompresses a .tar.gz archive to a target directory.
func DecompressTarGz(source, target string) error {
	f, err := os.Open(source)
	if err != nil {
		return fmt.Errorf("failed to open source file: %w", err)
	}
	defer f.Close()

	gr, err := gzip.NewReader(f)
	if err != nil {
		return fmt.Errorf("failed to create gzip reader: %w", err)
	}
	defer gr.Close()

	tr := tar.NewReader(gr)

	for {
		header, err := tr.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("failed to read tar header: %w", err)
		}

		targetPath := filepath.Join(target, header.Name)

		if header.Typeflag == tar.TypeDir {
			if err := os.MkdirAll(targetPath, os.FileMode(header.Mode)); err != nil {
				return fmt.Errorf("failed to create directory: %w", err)
			}
			continue
		}

		out, err := os.OpenFile(targetPath, os.O_CREATE|os.O_WRONLY, os.FileMode(header.Mode))
		if err != nil {
			return fmt.Errorf("failed to create file: %w", err)
		}
		defer out.Close()

		if _, err := io.Copy(out, tr); err != nil {
			return fmt.Errorf("failed to copy file content: %w", err)
		}
	}

	return nil
}

// CompressZip compresses a directory or file into a .zip archive.
func CompressZip(source, target string) error {
	f, err := os.Create(target)
	if err != nil {
		return fmt.Errorf("failed to create target file: %w", err)
	}
	defer f.Close()

	zw := zip.NewWriter(f)
	defer zw.Close()

	return filepath.Walk(source, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		if info.IsDir() {
			return nil
		}

		header, err := zip.FileInfoHeader(info)
		if err != nil {
			return fmt.Errorf("failed to create zip header: %w", err)
		}

		relPath, err := filepath.Rel(source, path)
		if err != nil {
			return fmt.Errorf("failed to get relative path: %w", err)
		}
		if relPath == "." {
			return nil
		}
		header.Name = relPath

		writer, err := zw.CreateHeader(header)
		if err != nil {
			return fmt.Errorf("failed to create zip file: %w", err)
		}

		src, err := os.Open(path)
		if err != nil {
			return fmt.Errorf("failed to open file: %w", err)
		}
		defer src.Close()

		if _, err := io.Copy(writer, src); err != nil {
			return fmt.Errorf("failed to copy file content: %w", err)
		}

		return nil
	})
}

// DecompressZip decompresses a .zip archive to a target directory.
func DecompressZip(source, target string) error {
	reader, err := zip.OpenReader(source)
	if err != nil {
		return fmt.Errorf("failed to open zip file: %w", err)
	}
	defer reader.Close()

	for _, zf := range reader.File {
		targetPath := filepath.Join(target, zf.Name)

		if zf.FileInfo().IsDir() {
			if err := os.MkdirAll(targetPath, zf.Mode()); err != nil {
				return fmt.Errorf("failed to create directory: %w", err)
			}
			continue
		}

		fileWriter, err := os.OpenFile(targetPath, os.O_CREATE|os.O_WRONLY, zf.Mode())
		if err != nil {
			return fmt.Errorf("failed to create file: %w", err)
		}
		defer fileWriter.Close()

		fileReader, err := zf.Open()
		if err != nil {
			return fmt.Errorf("failed to open file in zip: %w", err)
		}
		defer fileReader.Close()

		if _, err := io.Copy(fileWriter, fileReader); err != nil {
			return fmt.Errorf("failed to copy file content: %w", err)
		}
	}

	return nil
}

// CompressGzip compresses a file into a .gz file.
func CompressGzip(source, target string) error {
	src, err := os.Open(source)
	if err != nil {
		return fmt.Errorf("failed to open source file: %w", err)
	}
	defer src.Close()

	dst, err := os.Create(target)
	if err != nil {
		return fmt.Errorf("failed to create target file: %w", err)
	}
	defer dst.Close()

	gw := gzip.NewWriter(dst)
	defer gw.Close()

	if _, err := io.Copy(gw, src); err != nil {
		return fmt.Errorf("failed to compress file: %w", err)
	}

	return nil
}

// DecompressGzip decompresses a .gz file to a target file.
func DecompressGzip(source, target string) error {
	src, err := os.Open(source)
	if err != nil {
		return fmt.Errorf("failed to open source file: %w", err)
	}
	defer src.Close()

	gr, err := gzip.NewReader(src)
	if err != nil {
		return fmt.Errorf("failed to create gzip reader: %w", err)
	}
	defer gr.Close()

	dst, err := os.Create(target)
	if err != nil {
		return fmt.Errorf("failed to create target file: %w", err)
	}
	defer dst.Close()

	if _, err := io.Copy(dst, gr); err != nil {
		return fmt.Errorf("failed to decompress file: %w", err)
	}

	return nil
}

// GetArchiveType detects the type of archive from the file extension.
func GetArchiveType(filename string) string {
	lower := strings.ToLower(filename)
	switch {
	case strings.HasSuffix(lower, ".tar.gz") || strings.HasSuffix(lower, ".tgz"):
		return "tar.gz"
	case strings.HasSuffix(lower, ".tar"):
		return "tar"
	case strings.HasSuffix(lower, ".zip"):
		return "zip"
	case strings.HasSuffix(lower, ".gz"):
		return "gz"
	case strings.HasSuffix(lower, ".bz2"):
		return "bz2"
	case strings.HasSuffix(lower, ".zst"):
		return "zst"
	default:
		return "unknown"
	}
}

// IsCompressed checks if a file is compressed.
func IsCompressed(filename string) bool {
	t := GetArchiveType(filename)
	return t != "unknown" && t != ""
}

// CompressFile compresses a file based on the target extension.
func CompressFile(source, target string) error {
	switch GetArchiveType(target) {
	case "tar.gz":
		return CompressTarGz(source, target)
	case "zip":
		return CompressZip(source, target)
	case "gz":
		return CompressGzip(source, target)
	default:
		return fmt.Errorf("unsupported compression format: %s", target)
	}
}

// DecompressFile decompresses a file based on the source extension.
func DecompressFile(source, target string) error {
	switch GetArchiveType(source) {
	case "tar.gz":
		return DecompressTarGz(source, target)
	case "zip":
		return DecompressZip(source, target)
	case "gz":
		return DecompressGzip(source, target)
	default:
		return fmt.Errorf("unsupported decompression format: %s", source)
	}
}

// ListArchiveContents lists the contents of an archive file.
func ListArchiveContents(archivePath string) ([]string, error) {
	switch GetArchiveType(archivePath) {
	case "tar.gz":
		return listTarGzContents(archivePath)
	case "zip":
		return listZipContents(archivePath)
	default:
		return nil, fmt.Errorf("unsupported archive format: %s", archivePath)
	}
}

func listTarGzContents(archivePath string) ([]string, error) {
	f, err := os.Open(archivePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open source file: %w", err)
	}
	defer f.Close()

	gr, err := gzip.NewReader(f)
	if err != nil {
		return nil, fmt.Errorf("failed to create gzip reader: %w", err)
	}
	defer gr.Close()

	tr := tar.NewReader(gr)

	var contents []string
	for {
		header, err := tr.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, fmt.Errorf("failed to read tar header: %w", err)
		}
		contents = append(contents, header.Name)
	}

	return contents, nil
}

func listZipContents(archivePath string) ([]string, error) {
	reader, err := zip.OpenReader(archivePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open zip file: %w", err)
	}
	defer reader.Close()

	var contents []string
	for _, zf := range reader.File {
		contents = append(contents, zf.Name)
	}

	return contents, nil
}
