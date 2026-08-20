import type { ComponentType } from "react";
import { vi } from "vitest";
import type { DrawerAdapterProps } from "../adapters/DrawerAdapter";
import type { ModalAdapterProps } from "../adapters/ModalAdapter";

/**
 * Creates a mock DrawerAdapter component for testing.
 */
export const createMockDrawerAdapter = (overrides?: Partial<DrawerAdapterProps>): ComponentType<DrawerAdapterProps> => {
  const defaults: DrawerAdapterProps = {
    open: false,
    onClose: vi.fn(),
    onAnimationEnd: vi.fn(),
    ...overrides,
  };

  const MockDrawer = (props: DrawerAdapterProps) => {
    const merged = { ...defaults, ...props };
    return (
      <div data-testid="mock-drawer" data-open={String(merged.open)}>
        <button data-testid="mock-drawer-close" onClick={merged.onClose} type="button">
          close
        </button>
        <button data-testid="mock-drawer-anim-end" onClick={() => merged.onAnimationEnd(false)} type="button">
          anim-end
        </button>
        <div data-testid="mock-drawer-title">{merged.title}</div>
        <div data-testid="mock-drawer-extra">{merged.extra}</div>
        <div data-testid="mock-drawer-body">{merged.children}</div>
      </div>
    );
  };
  MockDrawer.displayName = "MockDrawerAdapter";
  return MockDrawer;
};

/**
 * Creates a mock ModalAdapter component for testing.
 */
export const createMockModalAdapter = (overrides?: Partial<ModalAdapterProps>): ComponentType<ModalAdapterProps> => {
  const defaults: ModalAdapterProps = {
    open: false,
    onClose: vi.fn(),
    onAnimationEnd: vi.fn(),
    ...overrides,
  };

  const MockModal = (props: ModalAdapterProps) => {
    const merged = { ...defaults, ...props };
    return (
      <div data-testid="mock-modal" data-open={String(merged.open)}>
        <button data-testid="mock-modal-close" onClick={merged.onClose} type="button">
          close
        </button>
        <button data-testid="mock-modal-anim-end" onClick={() => merged.onAnimationEnd(false)} type="button">
          anim-end
        </button>
        <div data-testid="mock-modal-title">{merged.title}</div>
        <div data-testid="mock-modal-footer">{merged.footer}</div>
        <div data-testid="mock-modal-body">{merged.children}</div>
      </div>
    );
  };
  MockModal.displayName = "MockModalAdapter";
  return MockModal;
};

/**
 * Reset all vi.fn() instances in an object.
 */
export const resetMockFns = (obj: Record<string, unknown>) => {
  for (const value of Object.values(obj)) {
    if (typeof value === "function" && "mockReset" in value) {
      (value as ReturnType<typeof vi.fn>).mockReset();
    }
  }
};
