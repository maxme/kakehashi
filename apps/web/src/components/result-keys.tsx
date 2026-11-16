"use client";

import { useEffect } from "react";

/**
 * ↑ and ↓ select the previous or next search result (the links marked `data-result`), from
 * anywhere on the page, also while typing in the search box. Renders nothing.
 */
export function ResultKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      // Arrows pick a candidate while composing Japanese, and keep their meaning in menus.
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest("select, textarea, audio, [role=menu]")) return;

      const links = [...document.querySelectorAll<HTMLAnchorElement>("a[data-result]")];
      const current = links.findIndex((a) => a.getAttribute("aria-current") === "true");
      const next = links[e.key === "ArrowDown" ? current + 1 : current - 1];
      if (!next) return;
      e.preventDefault();
      next.click();
      next.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
