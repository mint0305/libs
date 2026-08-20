import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorPage } from "./ErrorPage";
import { ForbiddenPage } from "./ForbiddenPage";
import { NotFoundPage } from "./NotFoundPage";

const mocks = vi.hoisted(() => ({
  back: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useRouter: () => ({
    history: {
      back: mocks.back,
    },
  }),
}));

vi.mock("@libs/ui", async () => {
  const actual = await vi.importActual<typeof import("@libs/ui")>("@libs/ui");
  return {
    ...actual,
    ErrorPage: ({ onBack, onHome, onReload }: { onBack?: () => void; onHome?: () => void; onReload?: () => void }) => (
      <div data-testid="ui-error-page">
        <button type="button" onClick={onBack}>
          back
        </button>
        <button type="button" onClick={onReload}>
          reload
        </button>
        <button type="button" onClick={onHome}>
          home
        </button>
      </div>
    ),
    ForbiddenPage: ({ onBack, onHome }: { onBack?: () => void; onHome?: () => void }) => (
      <div data-testid="ui-forbidden-page">
        <button type="button" onClick={onBack}>
          back
        </button>
        <button type="button" onClick={onHome}>
          home
        </button>
      </div>
    ),
    NotFoundPage: ({
      title,
      subTitle,
      onBack,
      onHome,
      onReload,
    }: {
      title?: string;
      subTitle?: string;
      onBack?: () => void;
      onHome?: () => void;
      onReload?: () => void;
    }) => (
      <div data-testid="ui-not-found-page">
        <span>{title}</span>
        <span>{subTitle}</span>
        <button type="button" onClick={onBack}>
          back
        </button>
        <button type="button" onClick={onReload}>
          reload
        </button>
        <button type="button" onClick={onHome}>
          home
        </button>
      </div>
    ),
  };
});

describe("starter status page adapters", () => {
  beforeEach(() => {
    mocks.back.mockClear();
    mocks.navigate.mockClear();
  });

  it("delegates forbidden page UI and wires router actions", () => {
    render(<ForbiddenPage homePath="/home" />);

    fireEvent.click(screen.getByRole("button", { name: "back" }));
    fireEvent.click(screen.getByRole("button", { name: "home" }));

    expect(screen.getByTestId("ui-forbidden-page")).toBeTruthy();
    expect(mocks.back).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/home" });
  });

  it("delegates error page UI and wires router actions", () => {
    render(<ErrorPage homePath="/ops" />);

    fireEvent.click(screen.getByRole("button", { name: "back" }));
    fireEvent.click(screen.getByRole("button", { name: "home" }));

    expect(screen.getByTestId("ui-error-page")).toBeTruthy();
    expect(mocks.back).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/ops" });
  });

  it("delegates not found copy to the UI page", () => {
    render(<NotFoundPage title="Missing" subTitle="Custom copy" homePath="/docs" />);

    expect(screen.getByTestId("ui-not-found-page")).toBeTruthy();
    expect(screen.getByText("Missing")).toBeTruthy();
    expect(screen.getByText("Custom copy")).toBeTruthy();
  });
});
