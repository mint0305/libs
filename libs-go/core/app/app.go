package app

import (
	"os"

	corelog "common.libs/core/log"
)

// ExitOnError logs the error and exits with code 1 if err is non-nil.
// This is the standard exit handler used across all Go services.
func ExitOnError(err error, msg string) {
	if err == nil {
		return
	}
	corelog.Error(err, msg)
	os.Exit(1)
}
