import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ErrorPage, ForbiddenPage, NotFoundPage } from "./StatusPage";

describe("StatusPage", () => {
  it("renders a router-free forbidden page with caller-provided actions", () => {
    const onBack = vi.fn();
    const onHome = vi.fn();

    render(<ForbiddenPage onBack={onBack} onHome={onHome} />);

    expect(screen.getByText("403")).toBeTruthy();
    expect(screen.getByText("抱歉，您没有权限访问此页面")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /返\s*回/ }));
    fireEvent.click(screen.getByRole("button", { name: /首\s*页/ }));

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onHome).toHaveBeenCalledTimes(1);
  });

  it("renders an error page with back, reload, and home actions", () => {
    const onBack = vi.fn();
    const onReload = vi.fn();
    const onHome = vi.fn();

    render(<ErrorPage onBack={onBack} onReload={onReload} onHome={onHome} />);

    expect(screen.getByText("500")).toBeTruthy();
    expect(screen.getByText("抱歉，服务出现异常，请稍后重试")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /返\s*回/ }));
    fireEvent.click(screen.getByRole("button", { name: /刷\s*新/ }));
    fireEvent.click(screen.getByRole("button", { name: /首\s*页/ }));

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(onHome).toHaveBeenCalledTimes(1);
  });

  it("allows not found copy to be customized without router context", () => {
    render(<NotFoundPage title="Missing" subTitle="Custom missing page" />);

    expect(screen.getByText("Missing")).toBeTruthy();
    expect(screen.getByText("Custom missing page")).toBeTruthy();
  });
});
