import type { AssistantState, AssistantStore } from "@ai-copilot/core";
import { useEffect, useState } from "react";

export function useAssistant(store: AssistantStore): AssistantState {
  const [state, setState] = useState<AssistantState>(store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe((newState) => {
      setState(newState);
    });
    return () => {
      unsubscribe();
    };
  }, [store]);

  return state;
}
