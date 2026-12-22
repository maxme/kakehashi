"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

/**
 * An explanation attached to a badge or a short label. Shown on hover and keyboard focus, and
 * toggled by a tap, so it also works on touch screens (a `title` attribute does not). Not for use
 * inside a link: it is a button.
 */
/** The tip's widest (18rem, and at most 80% of the screen) and its distance to the screen edge. */
const TIP_MAX_WIDTH = 288;
const SCREEN_MARGIN = 8;

export function Tip({ tip, children }: { tip: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // How far the tip is moved left of its trigger, so that at its widest it stays on screen.
  const [shift, setShift] = useState(0);
  const place = () => {
    const rect = root.current?.getBoundingClientRect();
    if (!rect) return;
    // The layout width: innerWidth grows on phones when something overflows the page.
    const screen = document.documentElement.clientWidth;
    const width = Math.min(TIP_MAX_WIDTH, screen * 0.8);
    const overflow = rect.left + width - (screen - SCREEN_MARGIN);
    setShift(Math.min(Math.max(overflow, 0), rect.left - SCREEN_MARGIN));
  };
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={root} className="group/tip relative inline-flex">
      <button
        type="button"
        onPointerEnter={place}
        onFocus={place}
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex cursor-help items-center after:absolute after:-inset-x-1 after:-inset-y-3 rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        style={{ left: -shift }}
        className={`absolute top-full z-30 mt-1.5 w-max max-w-[min(18rem,80vw)] rounded-lg bg-ink px-2.5 py-1.5 text-left text-xs leading-snug font-normal tracking-normal whitespace-pre-line text-paper shadow-lg ${
          open ? "block" : "hidden group-hover/tip:block group-has-[:focus-visible]/tip:block"
        }`}
      >
        {tip}
      </span>
    </span>
  );
}
