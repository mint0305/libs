import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ModalAdapterProps } from "../adapters/ModalAdapter";
import { Modal } from "./Modal";

vi.mock("../adapters/ModalAdapter", () => {
  const ModalMock = ({ title, footer, open, onClose, onAnimationEnd, modalRender, children }: ModalAdapterProps) => {
    const baseNode = (
      <div data-open={String(open)} data-testid="modal-adapter">
        <button data-testid="modal-close" onClick={onClose} type="button">
          close
        </button>
        <div data-testid="modal-title">{title}</div>
        <div data-testid="modal-footer">{footer}</div>
        <div data-testid="modal-body">{children}</div>
      </div>
    );
    const renderedNode = modalRender ? modalRender(baseNode) : baseNode;
    return (
      <div>
        <button data-testid="modal-animation-end" onClick={() => onAnimationEnd?.(false)} type="button">
          animation-end
        </button>
        {renderedNode}
      </div>
    );
  };
  return { ModalAdapter: ModalMock };
});

const SnapshotHarness = () => {
  const [modalId, setModalId] = useState<string | undefined>("modal-1");
  return (
    <Modal
      beforeClose={() => {
        setModalId(undefined);
      }}
      open={!!modalId}
      title={`Modal ${modalId ?? ""}`}
    >
      {modalId ? <div>content-{modalId}</div> : <div>empty-content</div>}
    </Modal>
  );
};

const InteractionHarness = () => {
  const [open, setOpen] = useState(true);
  const [clicked, setClicked] = useState(0);
  return (
    <>
      <Modal
        footer={
          <button data-testid="footer-action" onClick={() => setClicked((v) => v + 1)} type="button">
            footer-action
          </button>
        }
        beforeClose={() => {
          setOpen(false);
        }}
        open={open}
        title="Interaction Test"
      >
        <button data-testid="body-action" onClick={() => setClicked((v) => v + 1)} type="button">
          body-action
        </button>
      </Modal>
      <div data-testid="clicked-count">{clicked}</div>
    </>
  );
};

describe("Modal", () => {
  it("keeps last content during close transition", () => {
    render(<SnapshotHarness />);
    expect(screen.getByTestId("modal-title").textContent).toBe("Modal modal-1");
    expect(screen.getByTestId("modal-body").textContent).toContain("content-modal-1");

    fireEvent.click(screen.getByTestId("modal-close"));
    expect(screen.getByTestId("modal-adapter").getAttribute("data-open")).toBe("false");
    expect(screen.getByTestId("modal-title").textContent).toBe("Modal modal-1");
    expect(screen.getByTestId("modal-body").textContent).toContain("content-modal-1");

    fireEvent.click(screen.getByTestId("modal-animation-end"));
    expect(screen.getByTestId("modal-title").textContent).toBe("Modal ");
    expect(screen.getByTestId("modal-body").textContent).toContain("empty-content");
  });

  it("blocks footer/body interactions while closing", () => {
    render(<InteractionHarness />);
    fireEvent.click(screen.getByTestId("body-action"));
    fireEvent.click(screen.getByTestId("footer-action"));
    expect(screen.getByTestId("clicked-count").textContent).toBe("2");

    fireEvent.click(screen.getByTestId("modal-close"));
    fireEvent.click(screen.getByTestId("body-action"));
    fireEvent.click(screen.getByTestId("footer-action"));
    expect(screen.getByTestId("clicked-count").textContent).toBe("2");
  });

  it("renders trigger element", () => {
    render(
      <Modal open={false} title="Triggered" trigger={<span data-testid="my-trigger">Open</span>}>
        content
      </Modal>,
    );
    expect(screen.getByTestId("my-trigger")).toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const { axe } = await import("../__test-utils__/a11y");
    const { container } = render(
      <Modal open={true} title="Accessible Modal">
        <p>Modal content</p>
      </Modal>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
