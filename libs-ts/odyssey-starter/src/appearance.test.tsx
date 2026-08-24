import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { OdysseyAppProvider, useAppearance } from "./appearance";

function Probe() {
  const appearance = useAppearance();
  return <><output>{appearance.colorScheme}/{appearance.preset}/{appearance.density}</output><button onClick={() => appearance.setColorScheme("dark")}>dark</button><button onClick={() => appearance.setDensity("compact")}>compact</button></>;
}

describe("OdysseyAppProvider", () => {
  beforeEach(() => localStorage.clear());

  it("persists appearance choices per application", () => {
    const view = render(<OdysseyAppProvider appearance={{ storageKey: "appearance-test" }}><Probe /></OdysseyAppProvider>);
    expect(screen.getByText("system/ant-design/comfortable")).toBeInTheDocument();
    fireEvent.click(screen.getByText("dark"));
    fireEvent.click(screen.getByText("compact"));
    expect(screen.getByText("dark/ant-design/compact")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("appearance-test") ?? "{}")).toMatchObject({ colorScheme: "dark", density: "compact" });
    view.unmount();
    render(<OdysseyAppProvider appearance={{ storageKey: "appearance-test" }}><Probe /></OdysseyAppProvider>);
    expect(screen.getByText("dark/ant-design/compact")).toBeInTheDocument();
  });
});
