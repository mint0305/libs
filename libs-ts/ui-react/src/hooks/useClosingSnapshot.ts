import { useEffect, useRef, useState } from "react";

type UseClosingSnapshotResult<T> = {
  displayValue: T;
  isClosing: boolean;
  completeCloseTransition: () => void;
};

export const useClosingSnapshot = <T>(open: boolean, liveValue: T): UseClosingSnapshotResult<T> => {
  const [snapshotValue, setSnapshotValue] = useState(liveValue);
  const [closing, setClosing] = useState(false);
  const previousOpenRef = useRef(open);
  const latestOpenValueRef = useRef(liveValue);

  if (open) {
    latestOpenValueRef.current = liveValue;
  }

  useEffect(() => {
    if (open) {
      setClosing(false);
    } else if (previousOpenRef.current) {
      setSnapshotValue(latestOpenValueRef.current);
      setClosing(true);
    }
    previousOpenRef.current = open;
  }, [open]);

  const isTransitionClosing = !open && previousOpenRef.current;
  const isClosing = closing || isTransitionClosing;

  return {
    displayValue: isClosing ? snapshotValue : liveValue,
    isClosing,
    completeCloseTransition: () => {
      previousOpenRef.current = false;
      setClosing(false);
    },
  };
};
