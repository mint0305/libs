// biome-ignore-all lint/a11y/noLabelWithoutControl: Base UI renders the accessible checkbox control and hidden input inside the label.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox, CheckboxIndicator } from "./Checkbox";

describe("Checkbox", () => {
  it("exposes its label and toggles from the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <label>
        <Checkbox>
          <CheckboxIndicator />
        </Checkbox>
        接收更新
      </label>,
    );
    const checkbox = screen.getByRole("checkbox", { name: "接收更新" });
    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();
  });

  it("toggles when its visible label is clicked", async () => {
    const user = userEvent.setup();
    render(
      <label>
        <Checkbox>
          <CheckboxIndicator />
        </Checkbox>
        接收更新
      </label>,
    );
    await user.click(screen.getByText("接收更新"));
    expect(screen.getByRole("checkbox", { name: "接收更新" })).toBeChecked();
  });
});
