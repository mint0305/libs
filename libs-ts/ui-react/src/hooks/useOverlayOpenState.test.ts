import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useOverlayOpenState } from "./useOverlayOpenState";

describe("useOverlayOpenState", () => {
  describe("uncontrolled mode", () => {
    it("starts closed when open prop is undefined", () => {
      const { result } = renderHook(() => useOverlayOpenState({}));
      expect(result.current.open).toBe(false);
      expect(result.current.isControlled).toBe(false);
    });

    it("opens via handleOpen", async () => {
      const { result } = renderHook(() => useOverlayOpenState({}));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(true);
      });

      expect(result.current.open).toBe(true);
    });

    it("closes via handleClose", async () => {
      const { result } = renderHook(() => useOverlayOpenState({}));

      await act(async () => {
        await result.current.handleOpen();
      });
      expect(result.current.open).toBe(true);

      await act(async () => {
        const closed = await result.current.handleClose("ok");
        expect(closed).toBe(true);
      });

      expect(result.current.open).toBe(false);
    });
  });

  describe("controlled mode", () => {
    it("follows the open prop (true)", () => {
      const { result } = renderHook(() => useOverlayOpenState({ open: true }));
      expect(result.current.open).toBe(true);
      expect(result.current.isControlled).toBe(true);
    });

    it("follows the open prop (false)", () => {
      const { result } = renderHook(() => useOverlayOpenState({ open: false }));
      expect(result.current.open).toBe(false);
      expect(result.current.isControlled).toBe(true);
    });

    it("does not change internal state on handleOpen", async () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ open: false, onOpenChange }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(true);
      });

      // In controlled mode, open still reflects the prop, not internal state
      expect(result.current.open).toBe(false);
      expect(onOpenChange).toHaveBeenCalledWith(true);
    });
  });

  describe("beforeOpen guard", () => {
    it("prevents opening when returns false", async () => {
      const beforeOpen = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ beforeOpen }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(false);
      });

      expect(result.current.open).toBe(false);
      expect(beforeOpen).toHaveBeenCalledTimes(1);
    });

    it("allows opening when returns void", async () => {
      const beforeOpen = vi.fn(() => undefined);
      const { result } = renderHook(() => useOverlayOpenState({ beforeOpen }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(true);
      });

      expect(result.current.open).toBe(true);
    });

    it("allows opening when returns true", async () => {
      const beforeOpen = vi.fn(() => true);
      const { result } = renderHook(() => useOverlayOpenState({ beforeOpen }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(true);
      });

      expect(result.current.open).toBe(true);
    });

    it("supports async beforeOpen that resolves to true", async () => {
      const beforeOpen = vi.fn(async () => true);
      const { result } = renderHook(() => useOverlayOpenState({ beforeOpen }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(true);
      });

      expect(result.current.open).toBe(true);
    });

    it("prevents opening when async beforeOpen resolves to false", async () => {
      const beforeOpen = vi.fn(async () => false);
      const { result } = renderHook(() => useOverlayOpenState({ beforeOpen }));

      await act(async () => {
        const opened = await result.current.handleOpen();
        expect(opened).toBe(false);
      });

      expect(result.current.open).toBe(false);
    });
  });

  describe("beforeClose guard", () => {
    it("prevents closing when returns false", async () => {
      const beforeClose = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ beforeClose }));

      await act(async () => {
        await result.current.handleOpen();
      });
      expect(result.current.open).toBe(true);

      await act(async () => {
        const closed = await result.current.handleClose("ok");
        expect(closed).toBe(false);
      });

      expect(result.current.open).toBe(true);
      expect(beforeClose).toHaveBeenCalledTimes(1);
    });

    it("supports async beforeClose that prevents closing", async () => {
      const beforeClose = vi.fn(async () => false);
      const { result } = renderHook(() => useOverlayOpenState({ beforeClose }));

      await act(async () => {
        await result.current.handleOpen();
      });
      expect(result.current.open).toBe(true);

      await act(async () => {
        const closed = await result.current.handleClose("ok");
        expect(closed).toBe(false);
      });

      expect(result.current.open).toBe(true);
    });

    it("allows closing when async beforeClose resolves to void", async () => {
      const beforeClose = vi.fn(async () => undefined);
      const { result } = renderHook(() => useOverlayOpenState({ beforeClose }));

      await act(async () => {
        await result.current.handleOpen();
      });

      await act(async () => {
        const closed = await result.current.handleClose("ok");
        expect(closed).toBe(true);
      });

      expect(result.current.open).toBe(false);
    });
  });

  describe("onCancel callback", () => {
    it("is called only when reason is cancel", async () => {
      const onCancel = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });

      await act(async () => {
        await result.current.handleClose("cancel");
      });

      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it("is not called for ok reason", async () => {
      const onCancel = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });

      await act(async () => {
        await result.current.handleClose("ok");
      });

      expect(onCancel).not.toHaveBeenCalled();
    });

    it("is not called for programmatic reason", async () => {
      const onCancel = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });

      await act(async () => {
        await result.current.handleClose("programmatic");
      });

      expect(onCancel).not.toHaveBeenCalled();
    });

    it("prevents closing when returns false", async () => {
      const onCancel = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });
      expect(result.current.open).toBe(true);

      await act(async () => {
        const closed = await result.current.handleClose("cancel");
        expect(closed).toBe(false);
      });

      expect(result.current.open).toBe(true);
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it("prevents closing when async onCancel resolves to false", async () => {
      const onCancel = vi.fn(async () => false);
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });
      expect(result.current.open).toBe(true);

      await act(async () => {
        const closed = await result.current.handleClose("cancel");
        expect(closed).toBe(false);
      });

      expect(result.current.open).toBe(true);
    });

    it("allows closing when onCancel returns void", async () => {
      const onCancel = vi.fn(() => undefined);
      const { result } = renderHook(() => useOverlayOpenState({ onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });

      await act(async () => {
        const closed = await result.current.handleClose("cancel");
        expect(closed).toBe(true);
      });

      expect(result.current.open).toBe(false);
    });
  });

  describe("onOpenChange callback", () => {
    it("fires onOpenChange(true) when opening", async () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ onOpenChange }));

      await act(async () => {
        await result.current.handleOpen();
      });

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it("fires onOpenChange(false) when closing", async () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useOverlayOpenState({ onOpenChange }));

      await act(async () => {
        await result.current.handleOpen();
      });
      onOpenChange.mockClear();

      await act(async () => {
        await result.current.handleClose("ok");
      });

      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it("does not fire when beforeOpen guard prevents opening", async () => {
      const onOpenChange = vi.fn();
      const beforeOpen = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ onOpenChange, beforeOpen }));

      await act(async () => {
        await result.current.handleOpen();
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("does not fire when beforeClose guard prevents closing", async () => {
      const onOpenChange = vi.fn();
      const beforeClose = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ onOpenChange, beforeClose }));

      await act(async () => {
        await result.current.handleOpen();
      });
      onOpenChange.mockClear();

      await act(async () => {
        await result.current.handleClose("ok");
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("does not fire when onCancel guard prevents closing", async () => {
      const onOpenChange = vi.fn();
      const onCancel = vi.fn(() => false);
      const { result } = renderHook(() => useOverlayOpenState({ onOpenChange, onCancel }));

      await act(async () => {
        await result.current.handleOpen();
      });
      onOpenChange.mockClear();

      await act(async () => {
        await result.current.handleClose("cancel");
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });
});
