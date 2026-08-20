export const TABLE_INTERACTION_METRIC_EVENT = "ops:interaction-metric";

export interface InteractionMetricPayload {
  name: string;
  duration: number;
  meta?: Record<string, unknown>;
}

interface MeasureInteractionCommitOptions<T> {
  metricName: string;
  action: () => T;
  meta?: Record<string, unknown>;
  now?: () => number;
  requestAnimationFrameImpl?: (callback: FrameRequestCallback) => number;
  emit?: (payload: InteractionMetricPayload) => void;
}

const defaultEmit = (payload: InteractionMetricPayload) => {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new CustomEvent<InteractionMetricPayload>(TABLE_INTERACTION_METRIC_EVENT, { detail: payload }));
};

export const measureInteractionCommit = <T>({
  metricName,
  action,
  meta,
  now = () => performance.now(),
  requestAnimationFrameImpl = (callback) => requestAnimationFrame(callback),
  emit = defaultEmit,
}: MeasureInteractionCommitOptions<T>) => {
  const start = now();
  const result = action();

  Promise.resolve().then(() => {
    requestAnimationFrameImpl(() => {
      const duration = Math.max(0, now() - start);
      emit({
        name: metricName,
        duration,
        meta,
      });
    });
  });

  return result;
};
