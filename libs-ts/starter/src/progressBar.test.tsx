import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mockStart = vi.fn();
const mockStop = vi.fn();
let mockIsLoading = false;

vi.mock("@bprogress/react", () => ({
  useProgress: () => ({ start: mockStart, stop: mockStop }),
}));

vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: any) => select({ isLoading: mockIsLoading }),
}));

import { RouterProgressBar } from "./progressBar";

describe("RouterProgressBar", () => {
  it("calls start when router is loading", () => {
    mockIsLoading = true;
    mockStart.mockClear();
    mockStop.mockClear();

    render(<RouterProgressBar />);
    expect(mockStart).toHaveBeenCalledTimes(1);
    expect(mockStop).not.toHaveBeenCalled();
  });

  it("calls stop when router is not loading", () => {
    mockIsLoading = false;
    mockStart.mockClear();
    mockStop.mockClear();

    render(<RouterProgressBar />);
    expect(mockStop).toHaveBeenCalledTimes(1);
    expect(mockStart).not.toHaveBeenCalled();
  });

  it("renders null (headless component)", () => {
    const { container } = render(<RouterProgressBar />);
    expect(container.innerHTML).toBe("");
  });
});
