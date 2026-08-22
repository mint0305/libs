import { render } from "@testing-library/react";
import { Select, SelectIcon, SelectTrigger, SelectValue } from "./Select";

describe("Select", () => {
  it("exposes shrinkable value and icon anatomy", () => {
    const { container } = render(
      <Select>
        <SelectTrigger aria-label="City" style={{ width: "6rem" }}>
          <SelectValue placeholder="A very long city name" />
          <SelectIcon />
        </SelectTrigger>
      </Select>,
    );

    expect(container.querySelector('[data-od-slot="select-trigger"]')).toBeInTheDocument();
    expect(container.querySelector('[data-od-slot="select-value"]')).toBeInTheDocument();
    expect(container.querySelector('[data-od-slot="select-icon"]')).toBeInTheDocument();
  });
});
