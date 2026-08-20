package file

import (
	"fmt"
	"os"
)

// WriteService writes a systemd service file under /etc/systemd/system.
func WriteService(name, content string) error {
	servicePath := fmt.Sprintf("/etc/systemd/system/%s.service", name)
	if err := os.WriteFile(servicePath, []byte(content), 0644); err != nil {
		return fmt.Errorf("failed to write service file %s: %w", servicePath, err)
	}
	return nil
}
