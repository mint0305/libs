package mail_test

import (
	"testing"
)

func TestDeduplicateEmails(t *testing.T) {
	result := mail.DeduplicateEmails([]string{"a@b.com", "a@b.com", "c@d.com"})
	if len(result) != 2 {
		t.Fatalf("expected 2, got %d", len(result))
	}
}
