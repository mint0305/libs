import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { Button } from "./Button";

describe("Button", () => {
  it("fires actions and forwards native attributes", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} type="button">
        保存
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("blocks interaction while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        保存
      </Button>,
    );
    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("has no basic accessibility violations", async () => {
    const { container } = render(<Button>继续</Button>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders and cleans up an outline wave selected by the preset recipe", () => {
    render(<Button>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" });
    button.style.setProperty("--_od-feedback-outline-wave-enabled", "1");
    button.style.setProperty("--od-duration-fast", "120ms");
    fireEvent.click(button);
    const effect = button.querySelector('[data-od-slot="button-feedback-effect"]');
    expect(effect).toBeInTheDocument();
    if (effect) {
      effect.dispatchEvent(Object.assign(new Event("animationend", { bubbles: true }), { animationName: "od-outline-wave-opacity", elapsedTime: 2 }));
    }
    expect(button.querySelector('[data-od-slot="button-feedback-effect"]')).not.toBeInTheDocument();
  });

  it("starts a positional ripple and releases it with the pointer", () => {
    render(<Button variant="solid">继续</Button>);
    const button = screen.getByRole("button", { name: "继续" });
    button.style.setProperty("--_od-feedback-radial-ripple-enabled", "1");
    button.style.setProperty("--od-duration-fast", "120ms");
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue({
      bottom: 40,
      height: 40,
      left: 0,
      right: 100,
      toJSON: () => ({}),
      top: 0,
      width: 100,
      x: 0,
      y: 0,
    });
    fireEvent.pointerDown(button, { clientX: 20, clientY: 10, pointerId: 1, pointerType: "mouse" });
    const effect = button.querySelector('[data-od-slot="button-feedback-effect"]');
    expect(effect).toBeInTheDocument();
    expect((effect as HTMLElement).style.getPropertyValue("--_od-ripple-x")).not.toBe("");
    fireEvent.pointerUp(button, { pointerId: 1, pointerType: "mouse" });
    const child = effect?.firstElementChild;
    if (child) fireEvent.animationEnd(child);
    expect(button.querySelector('[data-od-slot="button-feedback-effect"]')).not.toBeInTheDocument();
  });

  it("allows interaction feedback to be disabled without affecting clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disablePressFeedback onClick={onClick}>
        保存
      </Button>,
    );
    const button = screen.getByRole("button", { name: "保存" });
    button.style.setProperty("--_od-feedback-outline-wave-enabled", "1");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button.querySelector('[data-od-slot="button-feedback-effect"]')).not.toBeInTheDocument();
  });
});
