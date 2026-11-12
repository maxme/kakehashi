"use client";

import { useEffect, useState } from "react";
import { THEME_KEY } from "./theme-constants";

export type Theme = "light" | "dark";

/** The theme in effect: the reader's choice, otherwise the system preference. */
function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** The theme a click switches to, and a function that switches to it. */
export function useThemeToggle() {
  const [current, setCurrent] = useState<Theme | null>(null);
  useEffect(() => setCurrent(currentTheme()), []);
  const next: Theme = current === "dark" ? "light" : "dark";
  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Blocked storage: the choice lasts until the page is reloaded.
    }
    setCurrent(next);
  };
  return { next, toggle };
}
