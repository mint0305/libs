package audit

import "time"

// AuditEntry represents a single auditable event.
type AuditEntry struct {
	Timestamp time.Time
	Actor     string
	Action    string
	Resource  string
	IP        string
	Details   map[string]interface{}
}

// AuditLogger records audit entries.
type AuditLogger interface {
	Log(entry AuditEntry)
}
