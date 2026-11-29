import { useCallback, useEffect, useRef } from "react";
import { useDockLayoutStore } from "./dockLayoutStore";
import type { PanelId, PanelZone } from "./panelRegistry";

const ITEMS: { id: PanelId; zone: PanelZone; label: string; glyph: string }[] = [
  { id: "preview", zone: "center", label: "Xem trước", glyph: "◉" },
  { id: "timeline", zone: "center", label: "Timeline", glyph: "▤" },
  { id: "assets", zone: "left", label: "Thư viện", glyph: "▧" },
  { id: "design", zone: "right", label: "Thiết kế", glyph: "⚙" },
  { id: "renders", zone: "right", label: "Xuất video", glyph: "⇧" },
];

const ZONES: PanelZone[] = ["center", "left", "right"];

export function MobileDockNav() {
  const activePanel = useDockLayoutStore((state) => state.activePanel);
  const controller = useDockLayoutStore((state) => state.controller);
  const setZoneVisible = useDockLayoutStore((state) => state.setZoneVisible);
  const activatePanel = useDockLayoutStore((state) => state.activatePanel);

  const showPanel = useCallback(
    (id: PanelId, zone: PanelZone) => {
      for (const candidate of ZONES) setZoneVisible(candidate, candidate === zone);
      activatePanel(id);
    },
    [activatePanel, setZoneVisible],
  );

  const wasMobile = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const apply = () => {
      if (media.matches) {
        wasMobile.current = true;
        showPanel("preview", "center");
      } else if (wasMobile.current) {
        wasMobile.current = false;
        for (const zone of ZONES) setZoneVisible(zone, true);
      }
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [controller, setZoneVisible, showPanel]);

  return (
    <nav className="hf-mobile-dock-nav" aria-label="Điều hướng trình biên tập">
      {ITEMS.map((item) => {
        const selected = activePanel === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-current={selected ? "page" : undefined}
            className={selected ? "hf-mobile-dock-nav-item is-active" : "hf-mobile-dock-nav-item"}
            onClick={() => showPanel(item.id, item.zone)}
          >
            <span className="hf-mobile-dock-nav-glyph" aria-hidden="true">{item.glyph}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
