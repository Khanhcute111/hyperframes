// @vitest-environment happy-dom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileDockNav } from "./MobileDockNav";
import { useDockLayoutStore, type DockController } from "./dockLayoutStore";
import { PANEL_IDS } from "./panelRegistry";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLDivElement;
let controller: DockController;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  controller = {
    open: vi.fn(),
    activate: vi.fn(),
    setTitle: vi.fn(),
    close: vi.fn(),
    setGroupVisible: vi.fn(),
    reset: vi.fn(),
  };
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
  useDockLayoutStore.setState({
    controller,
    panels: PANEL_IDS,
    openPanels: new Set(PANEL_IDS.filter((id) => id !== "slideshow")),
    visiblePanels: new Set(PANEL_IDS),
    activePanel: "preview",
    pendingActivation: null,
  });
  root = createRoot(host);
  act(() => root?.render(<MobileDockNav />));
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
  useDockLayoutStore.setState({ controller: null, pendingActivation: null });
});

describe("MobileDockNav", () => {
  it("switches to the selected side panel and hides the other zones", () => {
    const library = host.querySelector<HTMLButtonElement>('button[aria-label="Thư viện"]');
    expect(library).not.toBeNull();
    act(() => library?.click());

    expect(controller.setGroupVisible).toHaveBeenCalledWith("preview", false);
    expect(controller.setGroupVisible).toHaveBeenCalledWith("timeline", false);
    expect(controller.setGroupVisible).toHaveBeenCalledWith("design", false);
    expect(controller.setGroupVisible).toHaveBeenCalledWith("assets", true);
    expect(controller.activate).toHaveBeenCalledWith("assets");
  });

  it("switches between Preview and Timeline as separate centre groups", () => {
    const timeline = host.querySelector<HTMLButtonElement>('button[aria-label="Timeline"]');
    expect(timeline).not.toBeNull();
    act(() => timeline?.click());

    expect(controller.setGroupVisible).toHaveBeenCalledWith("preview", false);
    expect(controller.setGroupVisible).toHaveBeenCalledWith("timeline", true);
    expect(controller.activate).toHaveBeenCalledWith("timeline");
  });

  it("exposes advanced panels in the More menu", () => {
    const more = host.querySelector<HTMLButtonElement>('button[aria-label="Thêm công cụ"]');
    expect(more).not.toBeNull();
    act(() => more?.click());

    const menu = host.querySelector('[role="menu"][aria-label="Các công cụ khác"]');
    expect(menu?.textContent).toContain("Mã nguồn");
    expect(menu?.textContent).toContain("Danh mục");
    expect(menu?.textContent).toContain("Trình chiếu");

    const code = [...(menu?.querySelectorAll("button") ?? [])].find((button) =>
      button.textContent?.includes("Mã nguồn"),
    );
    act(() => code?.click());
    expect(controller.activate).toHaveBeenCalledWith("code");
    expect(host.querySelector('[role="menu"][aria-label="Các công cụ khác"]')).toBeNull();
  });
});
