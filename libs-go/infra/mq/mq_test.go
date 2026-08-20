package mq

import (
	"context"
	"testing"
)

func TestMemoryBusPublishSubscribe(t *testing.T) {
	bus := NewMemoryBus()
	var received Message

	_ = bus.Subscribe("orders", func(ctx context.Context, msg Message) error {
		received = msg
		return nil
	})

	msg := NewMessage("order-service", "order.created", []byte(`{"id":1}`))
	err := bus.Publish(context.Background(), "orders", msg)
	if err != nil {
		t.Fatal(err)
	}
	if received.ID != msg.ID {
		t.Fatalf("expected message ID %s, got %s", msg.ID, received.ID)
	}
}

func TestMemoryBusNoSubscribers(t *testing.T) {
	bus := NewMemoryBus()
	msg := NewMessage("svc", "event", nil)
	err := bus.Publish(context.Background(), "empty-topic", msg)
	if err != nil {
		t.Fatal("publish with no subscribers should not error")
	}
}

func TestNewMessageGeneratesID(t *testing.T) {
	msg := NewMessage("src", "type", nil)
	if msg.ID == "" {
		t.Fatal("expected auto-generated ID")
	}
	if msg.Timestamp.IsZero() {
		t.Fatal("expected timestamp to be set")
	}
}
