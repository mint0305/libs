import { FloatButton } from "@libs/ui";
import { useCallback, useRef, useState } from "react";

export interface AssistantFloatButtonProps {
  label?: string;
  onClick: () => void;
}

export function AssistantFloatButton({ label = "AI", onClick }: AssistantFloatButtonProps) {
  const [position, setPosition] = useState({ right: 24, bottom: 24 });
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0, right: 0, bottom: 0 });
  const moved = useRef(false);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      dragging.current = true;
      moved.current = false;
      start.current = { x: e.clientX, y: e.clientY, right: position.right, bottom: position.bottom };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [position],
  );

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved.current = true;
    setPosition({
      right: start.current.right - dx,
      bottom: start.current.bottom - dy,
    });
  }, []);

  const onPointerUp = useCallback(() => {
    dragging.current = false;

    // 边缘吸附
    if (moved.current) {
      const threshold = 40;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let { right, bottom } = position;

      if (right < threshold) right = 24;
      if (vw - right - 40 < threshold) right = vw - 64;
      if (bottom < threshold) bottom = 24;
      if (vh - bottom - 40 < threshold) bottom = vh - 64;

      setPosition({ right, bottom });
    }
  }, [position]);

  const handleClick = useCallback(() => {
    if (!moved.current) onClick();
  }, [onClick]);

  return (
    <FloatButton
      type="primary"
      description={label}
      style={{ right: position.right, bottom: position.bottom, zIndex: 2147483000, cursor: "pointer", touchAction: "none" }}
      aria-label="Open assistant"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onClick={handleClick}
    />
  );
}
