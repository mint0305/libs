type EventCallback = () => void;

class EventBus {
  private events = new Map<string, EventCallback[]>();
  private isEmitting = false;

  on(event: string, callback: EventCallback) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)?.push(callback);
  }

  off(event: string, callback: EventCallback) {
    const callbacks = this.events.get(event);
    if (callbacks) {
      this.events.set(
        event,
        callbacks.filter((cb) => cb !== callback),
      );
    }
  }

  emit(event: string) {
    if (this.isEmitting) return;
    const callbacks = this.events.get(event);
    if (callbacks?.length) {
      this.isEmitting = true;
      callbacks.forEach((cb) => void cb());
      setTimeout(() => {
        this.isEmitting = false;
      }, 2000);
    }
  }
}

export const authErrorBus = new EventBus();
