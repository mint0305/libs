import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DocsApp, type DocsCatalog } from "./DocsApp";

const catalog: DocsCatalog = {
  defaultDocId: "intro",
  docAssets: {},
  docPaths: { guide: "guide", intro: "intro" },
  docRoutes: { guide: "guide", intro: "intro" },
  docs: [
    {
      content: "# Intro\n\nWelcome.",
      extension: "md",
      frontmatter: {},
      id: "intro",
      outline: [],
      path: "intro.md",
      title: "Intro",
    },
    {
      content: "# Guide\n\nHome.",
      extension: "md",
      frontmatter: {},
      id: "guide",
      outline: [],
      path: "guide.md",
      title: "Guide",
    },
  ],
  homeDocId: "guide",
  navbar: [{ docId: "intro", label: "Intro", sidebarRoot: "intro" }],
  navTree: [{ docId: "intro", key: "intro", label: "Intro", order: 0, type: "doc" }],
  siteConfig: {
    basePath: "/docs",
    docsDir: "docs",
    title: "Docs",
  },
};

describe("DocsApp", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-theme");
    window.history.replaceState(null, "", "/");
  });

  it("offers a shared compact mode toggle", async () => {
    const user = userEvent.setup();

    render(<DocsApp catalog={catalog} />);

    await user.click(screen.getByRole("button", { name: "开启紧凑模式" }));

    const stored = localStorage.getItem("ops:ui:theme-prefs");
    expect(stored).toContain('"compact":true');
  });

  it("offers the shared user actions menu when session props are provided", async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn().mockResolvedValue(undefined);

    render(<DocsApp catalog={catalog} onLogout={onLogout} username="alice" />);

    await user.hover(screen.getByText("alice"));
    await user.click(await screen.findByText("退出登录"));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("navigates to the site home doc when clicking the header brand", async () => {
    const user = userEvent.setup();

    render(<DocsApp catalog={catalog} />);

    await user.click(screen.getByRole("button", { name: "Docs" }));

    expect(screen.getByRole("heading", { level: 1, name: "Guide" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/docs/guide");
  });
});
