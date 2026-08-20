import { type Ref, ref } from "vue";

/**
 * A simple hook to manage loading state
 */
export function useLoading(initial = false): { loading: Ref<boolean>; start: () => void; stop: () => void; toggle: () => void } {
  const loading = ref(initial);

  const start = () => {
    loading.value = true;
  };

  const stop = () => {
    loading.value = false;
  };

  const toggle = () => {
    loading.value = !loading.value;
  };

  return { loading, start, stop, toggle };
}

/**
 * A hook to manage modal/drawer visible state
 */
export function useVisible(initial = false): { visible: Ref<boolean>; show: () => void; hide: () => void; toggle: () => void } {
  const visible = ref(initial);

  const show = () => {
    visible.value = true;
  };

  const hide = () => {
    visible.value = false;
  };

  const toggle = () => {
    visible.value = !visible.value;
  };

  return { visible, show, hide, toggle };
}
