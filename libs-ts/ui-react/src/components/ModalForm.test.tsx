import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ModalAdapterProps } from "../adapters/ModalAdapter";
import { Form } from "./Form";
import { ModalForm } from "./ModalForm";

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

// Mock ModalAdapter — Modal uses this internally
vi.mock("../adapters/ModalAdapter", () => {
  const ModalMock = ({ title, footer, open, onClose, onOk, onAnimationEnd, modalRender, children }: ModalAdapterProps) => {
    const baseNode = (
      <div data-testid="modal" data-open={String(open)}>
        <button data-testid="modal-close" onClick={onClose} type="button">
          close
        </button>
        {onOk && (
          <button data-testid="modal-ok" onClick={onOk} type="button">
            ok
          </button>
        )}
        <button data-testid="modal-animation-end" onClick={() => onAnimationEnd?.(false)} type="button">
          anim-end
        </button>
        <div data-testid="modal-title">{title}</div>
        <div data-testid="modal-footer">{footer}</div>
        <div data-testid="modal-body">{children}</div>
      </div>
    );
    const renderedNode = modalRender ? modalRender(baseNode) : baseNode;
    return <div>{renderedNode}</div>;
  };
  return { ModalAdapter: ModalMock };
});

// Mock antd Button and Space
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

describe("ModalForm", () => {
  it("renders form inside modal with correct title", () => {
    render(
      <ModalForm open={true} title="Test Modal Form">
        <Form.Item name="name" label="Name">
          <input data-testid="name-input" />
        </Form.Item>
      </ModalForm>,
    );
    expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("true");
    expect(screen.getByTestId("modal-title").textContent).toBe("Test Modal Form");
    expect(screen.getByTestId("name-input")).toBeInTheDocument();
  });

  it("renders with modal closed when open is false", () => {
    render(
      <ModalForm open={false} title="Closed Form">
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );
    expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("false");
  });

  it("renders trigger element", () => {
    render(
      <ModalForm title="Trigger Test" trigger={<span data-testid="trigger-btn">Open</span>}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );
    expect(screen.getByTestId("trigger-btn")).toBeInTheDocument();
  });

  it("opens modal when trigger is clicked", async () => {
    render(
      <ModalForm title="Trigger Open" trigger={<span data-testid="trigger-btn">Open</span>}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );

    expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("false");

    fireEvent.click(screen.getByTestId("trigger-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("true");
    });
  });

  it("calls onCancel when modal is closed via close button", async () => {
    const onCancel = vi.fn();
    render(
      <ModalForm open={true} title="Cancel Test" onCancel={onCancel}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );

    fireEvent.click(screen.getByTestId("modal-close"));
    await waitFor(() => {
      expect(onCancel).toHaveBeenCalled();
    });
  });

  it("calls onOpenChange(false) when modal is closed", async () => {
    const onOpenChange = vi.fn();
    render(
      <ModalForm open={true} title="OpenChange Test" modalProps={{ onOpenChange }}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );

    fireEvent.click(screen.getByTestId("modal-close"));
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("keeps modal open when beforeClose returns false", async () => {
    const onOpenChange = vi.fn();
    render(
      <ModalForm open={true} title="Block Close" beforeClose={() => false} modalProps={{ onOpenChange }}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );

    fireEvent.click(screen.getByTestId("modal-close"));

    // Wait a bit to ensure no async call happens
    await new Promise((r) => setTimeout(r, 50));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("true");
  });

  it("calls afterClose callback after close animation completes", async () => {
    const afterClose = vi.fn();
    render(
      <ModalForm open={true} title="AfterClose Test" afterClose={afterClose}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );

    // Close the modal
    fireEvent.click(screen.getByTestId("modal-close"));
    // Complete the close animation
    fireEvent.click(screen.getByTestId("modal-animation-end"));

    await waitFor(() => {
      expect(afterClose).toHaveBeenCalled();
    });
  });

  it("applies initialValues when open transitions from false to true", async () => {
    const ControlledHarness = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button data-testid="toggle" onClick={() => setOpen(true)} type="button">
            Open
          </button>
          <ModalForm open={open} title="Initial Values Test" initialValues={{ username: "initial-user" }}>
            <Form.Item name="username" label="Username">
              <input data-testid="username-input" />
            </Form.Item>
          </ModalForm>
        </>
      );
    };

    render(<ControlledHarness />);

    // Open the modal
    fireEvent.click(screen.getByTestId("toggle"));

    await waitFor(() => {
      const input = screen.getByTestId("username-input") as HTMLInputElement;
      expect(input.value).toBe("initial-user");
    });
  });

  it("resets fields when open transitions from false to true without initialValues", async () => {
    const ControlledHarness = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button data-testid="close-toggle" onClick={() => setOpen(false)} type="button">
            Close
          </button>
          <button data-testid="open-toggle" onClick={() => setOpen(true)} type="button">
            Open
          </button>
          <ModalForm open={open} title="Reset Test">
            <Form.Item name="username" label="Username">
              <input data-testid="username-input" />
            </Form.Item>
          </ModalForm>
        </>
      );
    };

    render(<ControlledHarness />);

    // Type something
    const input = screen.getByTestId("username-input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "dirty-value" } });
    expect(input.value).toBe("dirty-value");

    // Close then reopen
    fireEvent.click(screen.getByTestId("close-toggle"));
    fireEvent.click(screen.getByTestId("open-toggle"));

    await waitFor(() => {
      const updatedInput = screen.getByTestId("username-input") as HTMLInputElement;
      expect(updatedInput.value).toBe("");
    });
  });

  it("calls onFinish and closes modal on successful submit", async () => {
    const onFinish = vi.fn().mockReturnValue(undefined);
    const onCancel = vi.fn();
    render(
      <ModalForm open={true} title="Submit Test" onFinish={onFinish} onCancel={onCancel}>
        <Form.Item name="email" label="Email">
          <input data-testid="email-input" defaultValue="test@example.com" />
        </Form.Item>
      </ModalForm>,
    );

    // Click ok button (wired to handleFinish via onOk)
    fireEvent.click(screen.getByTestId("modal-ok"));

    await waitFor(() => {
      expect(onFinish).toHaveBeenCalled();
    });

    // After successful finish, onCancel should be called to close the modal
    await waitFor(() => {
      expect(onCancel).toHaveBeenCalled();
    });
  });

  it("keeps modal open when onFinish returns false", async () => {
    const onFinish = vi.fn().mockReturnValue(false);
    const onCancel = vi.fn();
    render(
      <ModalForm open={true} title="Reject Submit" onFinish={onFinish} onCancel={onCancel}>
        <Form.Item name="email" label="Email">
          <input data-testid="email-input" defaultValue="test@example.com" />
        </Form.Item>
      </ModalForm>,
    );

    // Click ok button (wired to handleFinish via onOk)
    fireEvent.click(screen.getByTestId("modal-ok"));

    await waitFor(() => {
      expect(onFinish).toHaveBeenCalled();
    });

    // Wait a bit to verify onCancel was NOT called
    await new Promise((r) => setTimeout(r, 50));
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByTestId("modal").getAttribute("data-open")).toBe("true");
  });

  it("resets form fields after close animation completes", async () => {
    const ControlledHarness = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          <ModalForm open={open} modalProps={{ onOpenChange: (v: boolean) => setOpen(v) }} title="Reset On Close">
            <Form.Item name="username" label="Username">
              <input data-testid="username-input" />
            </Form.Item>
          </ModalForm>
          <div data-testid="open-state">{String(open)}</div>
        </>
      );
    };

    render(<ControlledHarness />);

    // Type into the field
    const input = screen.getByTestId("username-input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "test-user" } });
    expect(input.value).toBe("test-user");

    // Close the modal
    fireEvent.click(screen.getByTestId("modal-close"));
    // Complete the close animation
    fireEvent.click(screen.getByTestId("modal-animation-end"));

    // After close transition completes, form should be reset
    await waitFor(() => {
      const updatedInput = screen.getByTestId("username-input") as HTMLInputElement;
      expect(updatedInput.value).toBe("");
    });
  });

  it("always wires ok button since handleFinish is always passed as onOk", () => {
    render(
      <ModalForm open={true} title="Always Confirm">
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );
    // ModalForm always passes onOk={handleFinish} to Modal, so the ok button is rendered
    expect(screen.getByTestId("modal-ok")).toBeInTheDocument();
  });

  it("passes modalProps to the underlying Modal", () => {
    render(
      <ModalForm open={true} title="Modal Props Test" modalProps={{ width: 600 }}>
        <Form.Item name="field" label="Field">
          <input />
        </Form.Item>
      </ModalForm>,
    );
    // Just verify it renders without error with custom modalProps
    expect(screen.getByTestId("modal")).toBeInTheDocument();
  });
});
