import type { AssistantState, AssistantStore } from "@ai-copilot/core";
import { onUnmounted, ref } from "vue-demi";

export function useAssistant(store: AssistantStore) {
  const state = ref<AssistantState>(store.getState());

  const unsubscribe = store.subscribe((newState) => {
    state.value = newState;
  });

  onUnmounted(() => {
    unsubscribe();
  });

  return state;
}
