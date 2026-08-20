package notify

import (
	"context"
	"errors"
	"fmt"
)

// Notifier sends messages to recipients through a specific channel.
type Notifier interface {
	Send(ctx context.Context, recipients []string, message string) error
}

// CompositeNotifier fans out to multiple notifiers.
type CompositeNotifier struct {
	notifiers []Notifier
}

func NewCompositeNotifier(notifiers ...Notifier) *CompositeNotifier {
	return &CompositeNotifier{notifiers: notifiers}
}

func (n *CompositeNotifier) Send(ctx context.Context, recipients []string, message string) error {
	var errs []error
	for _, notifier := range n.notifiers {
		if err := notifier.Send(ctx, recipients, message); err != nil {
			errs = append(errs, err)
		}
	}
	if len(errs) > 0 {
		return fmt.Errorf("some notifiers failed: %w", errors.Join(errs...))
	}
	return nil
}
