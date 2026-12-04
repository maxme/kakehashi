"use client";

import { useEffect, useRef } from "react";

/**
 * Placed first in the detail pane, which remounts when another word or kanji opens: when the
 * page was scrolled past the top of the pane, it scrolls back to it, so the new word is read
 * from its headword.
 */
export function ScrollToDetail() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = anchor.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }, []);
  return <span ref={anchor} aria-hidden className="block scroll-mt-28" />;
}
