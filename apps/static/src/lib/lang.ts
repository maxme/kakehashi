"use client";

import type { Lang } from "@kakehashi/core";
import { useSyncExternalStore } from "react";

export const LANG_KEY = "lang";
const EVENT = "kakehashi:lang";

/** Meaning language, chosen with the EN/FR toggle and remembered in this browser. */
export function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
}

export function writeLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Private mode or blocked storage: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

/** The current language; "en" during server rendering and before the browser's choice is known. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, readLang, () => "en");
}
