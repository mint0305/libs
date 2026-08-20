import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { DrawerAdapterProps } from "../adapters/DrawerAdapter";
import { Drawer } from "./Drawer";

vi.mock("../adapters/DrawerAdapter", () => {
  const DrawerMock = ({ title, extra, open, onClose, onAnimationEnd, children }: DrawerAdapterProps) => (
    <div data-open={String(open)} data-testid="drawer-adapter">
      <button data-testid="drawer-close" onClick={onClose} type="button">
        close
      </button>
      <button data-testid="drawer-animation-end" onClick={() => onAnimationEnd?.(false)} type="button">
        animation-end
      </button>
      <div data-testid="drawer-title">{title}</div>
      <div data-testid="drawer-extra">{extra}</div>
      <div data-testid="drawer-body">{children}</div>
    </div>
  );
  return { DrawerAdapter: DrawerMock };
});

vi.mock("antd", async (importOriginal) => {
  const actual = await importOriginal<typeof import("antd")>();
  return {
    ...actual,
    Button: ({ children, onClick, type }: { children?: React.ReactNode; onClick?: () => void; type?: string }) => (
      <button onClick={onClick} data-type={type} type="button">
        {children}
      </button>
    ),
    Space: ({ children, onClickCapture, style }: { children?: React.ReactNode; onClickCapture?: () => void; style?: React.CSSProperties }) => (
      <div onClickCapture={onClickCapture} style={style}>
        {children}
      </div>
    ),
  };
});

const SnapshotHarness = () => {
  const [taskId, setTaskId] = useState<string | undefined>("task-1");
  return (
    <Drawer
      beforeClose={() => {
        setTaskId(undefined);
      }}
      open={!!taskId}
      title={`Task ${taskId ?? ""}`}
    >
      {taskId ? <div>content-{taskId}</div> : <div>empty-content</div>}
    </Drawer>
  );
};

const InteractionHarness = () => {
  const [open, setOpen] = useState(true);
  const [clicked, setClicked] = useState(0);
  return (
    <>
      <Drawer
        beforeClose={() => {
          setOpen(false);
        }}
        extra={
          <button data-testid="extra-action" onClick={() => setClicked((v) => v + 1)} type="button">
            extra-action
          </button>
        }
        open={open}
        title="Interaction Test"
      >
        <button data-testid="body-action" onClick={() => setClicked((v) => v + 1)} type="button">
          body-action
        </button>
      </Drawer>
      <div data-testid="clicked-count">{clicked}</div>
    </>
  );
};

describe("Drawer", () => {
  it("keeps last content during close transition", () => {
    render(<SnapshotHarness />);
    expect(screen.getByTestId("drawer-title").textContent).toBe("Task task-1");
    expect(screen.getByTestId("drawer-body").textContent).toContain("content-task-1");

    fireEvent.click(screen.getByTestId("drawer-close"));
    expect(screen.getByTestId("drawer-adapter").getAttribute("data-open")).toBe("false");
    expect(screen.getByTestId("drawer-title").textContent).toBe("Task task-1");
    expect(screen.getByTestId("drawer-body").textContent).toContain("content-task-1");

    fireEvent.click(screen.getByTestId("drawer-animation-end"));
    expect(screen.getByTestId("drawer-title").textContent).toBe("Task ");
    expect(screen.getByTestId("drawer-body").textContent).toContain("empty-content");
  });

  it("blocks extra/body interactions while closing", () => {
    render(<InteractionHarness />);
    fireEvent.click(screen.getByTestId("body-action"));
    fireEvent.click(screen.getByTestId("extra-action"));
    expect(screen.getByTestId("clicked-count").textContent).toBe("2");

    fireEvent.click(screen.getByTestId("drawer-close"));
    fireEvent.click(screen.getByTestId("body-action"));
    fireEvent.click(screen.getByTestId("extra-action"));
    expect(screen.getByTestId("clicked-count").textContent).toBe("2");
  });

  it("renders trigger element when provided", () => {
    render(
      <Drawer open={false} title="Triggered" trigger={<span data-testid="my-trigger">Open</span>}>
        content
      </Drawer>,
    );
    expect(screen.getByTestId("my-trigger")).toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const { axe } = await import("../__test-utils__/a11y");
    const { container } = render(
      <Drawer open={true} title="Accessible Drawer">
        <p>Drawer content</p>
      </Drawer>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
