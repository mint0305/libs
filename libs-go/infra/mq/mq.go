package mq

import (
	"context"
	"time"

	"github.com/google/uuid"
)

// Message is the envelope for all published messages.
type Message struct {
	ID        string
	Timestamp time.Time
	Source    string
	Type      string
	Payload   []byte
}

// NewMessage creates a message with auto-generated ID and timestamp.
func NewMessage(source, msgType string, payload []byte) Message {
	return Message{
		ID:        uuid.NewString(),
		Timestamp: time.Now(),
		Source:    source,
		Type:      msgType,
		Payload:   payload,
	}
}

// Handler processes a received message.
type Handler func(ctx context.Context, msg Message) error

// Publisher sends messages to a topic.
type Publisher interface {
	Publish(ctx context.Context, topic string, msg Message) error
}

// Subscriber receives messages from a topic.
type Subscriber interface {
	Subscribe(topic string, handler Handler) error
	Close() error
}
