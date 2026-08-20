package audit

import (
	"time"

	corelog "common.libs/core/log"
)

// StdoutAuditLogger writes audit entries to the structured logger.
type StdoutAuditLogger struct{}

func NewStdoutAuditLogger() *StdoutAuditLogger {
	return &StdoutAuditLogger{}
}

func (l *StdoutAuditLogger) Log(entry AuditEntry) {
	corelog.Info("audit",
		corelog.KV("actor", entry.Actor),
		corelog.KV("action", entry.Action),
		corelog.KV("resource", entry.Resource),
		corelog.KV("ip", entry.IP),
		corelog.KV("timestamp", entry.Timestamp.Format(time.RFC3339)),
	)
}
