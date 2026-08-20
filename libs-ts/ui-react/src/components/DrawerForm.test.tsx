import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { DrawerAdapterProps } from "../adapters/DrawerAdapter";
import { DrawerForm } from "./DrawerForm";
import { Form } from "./Form";

// Polyfill matchMedia for antd responsive observer in jsdom
if (!window.matchMedia) {
  window.matchMedia = () =>
    ({
      matches: false,
      media: "",
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// Mock DrawerAdapter — Drawer uses this internally
vi.mock("../adapters/DrawerAdapter", () => {
  const DrawerMock = ({ title, extra, open, onClose, onAnimationEnd, children }: DrawerAdapterProps) => (
    <div data-testid="drawer" data-open={String(open)}>
      <button data-testid="drawer-close" onClick={onClose} type="button">
        close
      </button>
      <button data-testid="drawer-animation-end" onClick={() => onAnimationEnd?.(false)} type="button">
        anim-end
      </button>
      <div data-testid="drawer-title">{title}</div>
      <div data-testid="drawer-extra">{extra}</div>
      <div data-testid="drawer-body">{children}</div>
    </div>
  );
  return { DrawerAdapter: DrawerMock };
});

// Mock antd Button and Space (used by Drawer for the extra area)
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

describe("DrawerForm", () => {
  it("renders with drawer closed when open is false", () => {
    render(
      <DrawerForm open={false} title="Test Form">
        <Form.Item name="name" label="Name">
          <input data-testid="name-input" />
        </Form.Item>
      </DrawerForm>,
    );
    expect(screen.getByTestId("drawer").getAttribute("data-open")).toBe("false");
    expect(screen.getByTestId("drawer-title").textContent).toBe("Test Form");
  });

  it("renders with drawer open when open is true", () => {
    render(
      <DrawerForm open={true} title="Open Form">
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    expect(screen.getByTestId("drawer").getAttribute("data-open")).toBe("true");
  });

  it("renders trigger element", () => {
    const TriggerHarness = () => {
      const [open, setOpen] = useState(false);
      return (
        <DrawerForm
          open={open}
          onOpenChange={setOpen}
          title="Trigger Test"
          trigger={
            <button data-testid="trigger" type="button">
              Open
            </button>
          }
        >
          <Form.Item name="field" label="Field">
            <input />
          </Form.Item>
        </DrawerForm>
      );
    };

    render(<TriggerHarness />);
    expect(screen.getByTestId("trigger")).toBeInTheDocument();
  });

  it("shows confirm button when onFinish is provided", () => {
    const onFinish = vi.fn();
    render(
      <DrawerForm open={true} title="With Finish" onFinish={onFinish}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    // The Drawer renders a "确认" (confirm) button in the extra area when onOk is provided
    const confirmButton = screen.getByText("确认");
    expect(confirmButton).toBeInTheDocument();
  });

  it("always shows confirm button since handleFinish is always wired as onOk", () => {
    render(
      <DrawerForm open={true} title="No Finish">
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    // DrawerForm always passes onOk={handleFinish} to Drawer, so confirm button is always rendered
    expect(screen.getByText("确认")).toBeInTheDocument();
  });

  it("calls onOpenChange when drawer is closed", async () => {
    const onOpenChange = vi.fn();
    render(
      <DrawerForm open={true} title="Change Test" onOpenChange={onOpenChange}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    fireEvent.click(screen.getByTestId("drawer-close"));
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("passes extra content to the drawer", () => {
    render(
      <DrawerForm open={true} title="Extra Test" extra={<span data-testid="custom-extra">Custom Extra</span>}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    expect(screen.getByTestId("custom-extra")).toBeInTheDocument();
  });

  it("resets form fields on close", async () => {
    const ControlledHarness = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          <DrawerForm open={open} onOpenChange={(v) => setOpen(v)} title="Reset Test">
            <Form.Item name="username" label="Username">
              <input data-testid="username-input" />
            </Form.Item>
          </DrawerForm>
          <div data-testid="open-state">{String(open)}</div>
        </>
      );
    };

    render(<ControlledHarness />);
    const input = screen.getByTestId("username-input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "test-user" } });
    expect(input.value).toBe("test-user");

    // Close the drawer
    fireEvent.click(screen.getByTestId("drawer-close"));

    // Complete the close animation
    fireEvent.click(screen.getByTestId("drawer-animation-end"));

    // After close transition completes, form should be reset
    // The form gets re-rendered after snapshot clears
    await waitFor(() => {
      const updatedInput = screen.getByTestId("username-input") as HTMLInputElement;
      expect(updatedInput.value).toBe("");
    });
  });

  it("validates and calls onFinish with form values on confirm", async () => {
    const onFinish = vi.fn().mockReturnValue(undefined);
    render(
      <DrawerForm open={true} title="Submit Test" onFinish={onFinish}>
        <Form.Item name="email" label="Email">
          <input data-testid="email-input" defaultValue="test@example.com" />
        </Form.Item>
      </DrawerForm>,
    );

    // Click confirm button
    fireEvent.click(screen.getByText("确认"));

    await waitFor(() => {
      expect(onFinish).toHaveBeenCalled();
    });
  });

  it("keeps drawer open when beforeClose returns false", async () => {
    const onOpenChange = vi.fn();
    render(
      <DrawerForm open={true} title="Block Close" beforeClose={() => false} onOpenChange={onOpenChange}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );

    fireEvent.click(screen.getByTestId("drawer-close"));

    // onOpenChange should NOT be called since beforeClose blocked it
    await new Promise((r) => setTimeout(r, 50));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByTestId("drawer").getAttribute("data-open")).toBe("true");
  });

  it("passes loading prop to drawer", () => {
    render(
      <DrawerForm open={true} title="Loading Test" loading={true}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );
    // Drawer receives loading prop - just verify it renders without error
    expect(screen.getByTestId("drawer")).toBeInTheDocument();
  });

  it("supports uncontrolled mode via trigger", async () => {
    render(
      <DrawerForm title="Uncontrolled" trigger={<span data-testid="trigger-btn">Open</span>}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </DrawerForm>,
    );

    // Initially closed
    expect(screen.getByTestId("drawer").getAttribute("data-open")).toBe("false");

    // Click trigger to open (handleOpen is async)
    fireEvent.click(screen.getByTestId("trigger-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("drawer").getAttribute("data-open")).toBe("true");
    });
  });
});
