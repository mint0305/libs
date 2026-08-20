import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@libs/ui", () => ({
  Button: ({ children, onClick, type, danger }: any) => (
    <button onClick={onClick} data-type={type} data-danger={danger}>
      {children}
    </button>
  ),
  Modal: ({ children, open, title, onOk, onCancel, confirmLoading, okText, cancelText }: any) =>
    open ? (
      <div data-testid="mock-modal" role="dialog">
        <div data-testid="modal-title">{title}</div>
        <div>{children}</div>
        <button data-testid="modal-ok" onClick={onOk} disabled={confirmLoading}>
          {okText ?? "OK"}
        </button>
        <button data-testid="modal-cancel" onClick={onCancel}>
          {cancelText ?? "Cancel"}
        </button>
      </div>
    ) : null,
}));

import { LogoutButton } from "./LogoutButton";

describe("LogoutButton", () => {
  it("shows modal when button is clicked", () => {
    render(<LogoutButton onLogout={vi.fn()} />);
    expect(screen.queryByTestId("mock-modal")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    expect(screen.getByTestId("mock-modal")).toBeInTheDocument();
    expect(screen.getByTestId("modal-title")).toHaveTextContent("starter:auth.logout.title");
  });

  it("closes modal on cancel", () => {
    render(<LogoutButton onLogout={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    expect(screen.getByTestId("mock-modal")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("modal-cancel"));
    expect(screen.queryByTestId("mock-modal")).not.toBeInTheDocument();
  });

  it("calls onLogout on confirm and closes modal on success", async () => {
    const onLogout = vi.fn().mockResolvedValue(undefined);
    render(<LogoutButton onLogout={onLogout} />);

    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    fireEvent.click(screen.getByTestId("modal-ok"));

    await waitFor(() => {
      expect(onLogout).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId("mock-modal")).not.toBeInTheDocument();
  });

  it("shows error when onLogout fails", async () => {
    const onLogout = vi.fn().mockRejectedValue(new Error("fail"));
    render(<LogoutButton onLogout={onLogout} />);

    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    fireEvent.click(screen.getByTestId("modal-ok"));

    await waitFor(() => {
      expect(screen.getByText("starter:auth.logout.failed")).toBeInTheDocument();
    });
    // modal 仍然打开
    expect(screen.getByTestId("mock-modal")).toBeInTheDocument();
  });

  it("renders custom confirm message", () => {
    render(<LogoutButton onLogout={vi.fn()} confirmMessage="Are you sure?" />);
    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
  });

  it("calls onError when onLogout fails", async () => {
    const error = new Error("fail");
    const onError = vi.fn();
    const onLogout = vi.fn().mockRejectedValue(error);
    render(<LogoutButton onLogout={onLogout} onError={onError} />);

    fireEvent.click(screen.getByRole("button", { name: "starter:auth.logout.button" }));
    fireEvent.click(screen.getByTestId("modal-ok"));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(error);
    });
  });
});
