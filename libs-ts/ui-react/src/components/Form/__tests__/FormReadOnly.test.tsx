import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Form } from "../Form";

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

if (!window.ResizeObserver) {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  window.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
}

describe("Form readOnly behavior", () => {
  it("locks text input interaction when readOnly", () => {
    render(<Form fields={[{ name: "name", label: "姓名", type: "text", readOnly: true }]} />);

    const input = screen.getByRole("textbox");

    expect(input.getAttribute("readonly")).toBe("");
    expect(input.style.pointerEvents).toBe("none");
    expect(input.style.cursor).toBe("default");
  });

  it("locks textarea interaction when readOnly", () => {
    render(<Form fields={[{ name: "desc", label: "描述", type: "textarea", readOnly: true }]} />);

    const textarea = screen.getByRole("textbox");

    expect(textarea.getAttribute("readonly")).toBe("");
    expect(textarea.style.pointerEvents).toBe("none");
    expect(textarea.style.cursor).toBe("default");
  });

  it("locks password input interaction when readOnly", () => {
    const { container } = render(<Form fields={[{ name: "pwd", label: "密码", type: "password", readOnly: true }]} />);

    const input = screen.getByLabelText("密码");
    const wrapper = container.querySelector(".ant-input-affix-wrapper");

    expect(input.getAttribute("readonly")).toBe("");
    expect(wrapper).not.toBeNull();
    expect((wrapper as HTMLElement).style.pointerEvents).toBe("none");
    expect((wrapper as HTMLElement).style.cursor).toBe("default");
  });

  it("locks number input interaction when readOnly", () => {
    const { container } = render(<Form fields={[{ name: "count", label: "数量", type: "number", readOnly: true }]} />);

    const input = screen.getByRole("spinbutton");
    const numberWrapper = container.querySelector(".ant-input-number");

    expect(numberWrapper).not.toBeNull();
    expect(input.getAttribute("readonly")).toBe("");
    expect((numberWrapper as HTMLElement).style.pointerEvents).toBe("none");
    expect((numberWrapper as HTMLElement).style.cursor).toBe("default");
  });

  it("locks select interaction when readOnly", () => {
    const { container } = render(
      <Form
        fields={[
          {
            name: "status",
            label: "状态",
            type: "select",
            readOnly: true,
            options: [
              { label: "启用", value: "enabled" },
              { label: "停用", value: "disabled" },
            ],
          },
        ]}
      />,
    );

    const select = container.querySelector(".ant-select");

    expect(select).not.toBeNull();
    expect((select as HTMLElement).style.pointerEvents).toBe("none");
    expect((select as HTMLElement).style.cursor).toBe("default");
  });

  it("disables checkbox interaction when readOnly", () => {
    render(<Form fields={[{ name: "agree", label: "同意", type: "checkbox", readOnly: true }]} />);

    const checkbox = screen.getByRole("checkbox");

    expect((checkbox as HTMLInputElement).disabled).toBe(true);
  });

  it("disables radio interaction when readOnly", () => {
    render(
      <Form
        fields={[
          {
            name: "mode",
            label: "模式",
            type: "radio",
            readOnly: true,
            options: [
              { label: "A", value: "a" },
              { label: "B", value: "b" },
            ],
          },
        ]}
      />,
    );

    const radio = screen.getAllByRole("radio")[0];

    expect((radio as HTMLInputElement).disabled).toBe(true);
  });

  it("disables switch interaction when readOnly", () => {
    render(<Form fields={[{ name: "enabled", label: "启用", type: "switch", readOnly: true }]} />);

    const switchButton = screen.getByRole("switch");

    expect(switchButton.className).toContain("ant-switch-disabled");
  });

  it("locks date picker interaction when readOnly", () => {
    const { container } = render(<Form fields={[{ name: "date", label: "日期", type: "date", readOnly: true }]} />);

    const picker = container.querySelector(".ant-picker");

    expect(picker).not.toBeNull();
    expect((picker as HTMLElement).className).toContain("ant-picker-disabled");
    expect((picker as HTMLElement).style.pointerEvents).toBe("none");
  });

  it("locks time picker interaction when readOnly", () => {
    const { container } = render(<Form fields={[{ name: "time", label: "时间", type: "time", readOnly: true }]} />);

    const picker = container.querySelector(".ant-picker");

    expect(picker).not.toBeNull();
    expect((picker as HTMLElement).className).toContain("ant-picker-disabled");
    expect((picker as HTMLElement).style.pointerEvents).toBe("none");
  });

  it("locks tree select interaction when readOnly", () => {
    const { container } = render(
      <Form
        fields={[
          {
            name: "node",
            label: "节点",
            type: "treeSelect",
            readOnly: true,
          },
        ]}
      />,
    );

    const treeSelect = container.querySelector(".ant-select");

    expect(treeSelect).not.toBeNull();
    expect((treeSelect as HTMLElement).style.pointerEvents).toBe("none");
    expect((treeSelect as HTMLElement).style.cursor).toBe("default");
  });
});
