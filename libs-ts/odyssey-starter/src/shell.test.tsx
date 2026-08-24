import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OdysseyAppProvider } from "./appearance";
import { AppShell } from "./shell";

describe("AppShell menus", () => {
  it("opens user and theme menus with valid group context", async () => {
    const user = userEvent.setup();
    render(<OdysseyAppProvider appearance={{ storageKey: "shell-test" }}><AppShell appName="测试应用" navigation={[{ key: "/home", label: "首页" }]} activeKey="/home" onNavigate={vi.fn()} user={{ displayName: "运营员", roleLabel: "运营" }} onLogout={vi.fn()}><div>内容</div></AppShell></OdysseyAppProvider>);

    await user.click(screen.getByRole("button", { name: "用户菜单" }));
    expect(await screen.findByText("退出登录")).toBeVisible();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "主题设置" }));
    expect(await screen.findByText("色彩模式")).toBeVisible();
  });
});
