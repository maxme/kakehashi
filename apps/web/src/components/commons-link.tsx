"use client";

import type { Lang } from "@kakehashi/core";

import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";

/**
 * The Wikimedia Commons pronunciation file of a word (Ja-<word>.oga or .ogg), played right on the
 * page. Shown only when such a file exists. The words are the written form and the reading.
 */
export function CommonsAudio({ words, lang }: { words: string[]; lang: Lang }) {
  const [src, setSrc] = useState<string | null>(null);
  const key = words.join("\u0000");
  useEffect(() => {
    const titles = [...new Set(key.split("\u0000").filter(Boolean))].flatMap((w) => [
      `File:Ja-${w}.oga`,
      `File:Ja-${w}.ogg`,
    ]);
    if (titles.length === 0) return;
    let alive = true;
    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url&titles=${encodeURIComponent(titles.join("|"))}`;
    fetch(url)
      .then((r) => r.json())
      .then(
        (data: {
          query?: { pages?: Record<string, { missing?: string; imageinfo?: { url: string }[] }> };
        }) => {
          const found = Object.values(data.query?.pages ?? {}).find(
            (p) => !p.missing && p.imageinfo?.[0],
          );
          if (alive) setSrc(found?.imageinfo?.[0]?.url ?? null);
        },
      )
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [key]);
  if (!src) return null;
  return (
    // biome-ignore lint/a11y/useMediaCaption: a single pronunciation, there is no caption to give
    <audio
      controls
      preload="none"
      src={src}
      aria-label={messages(lang).word.commons}
      className="h-8 max-w-full align-middle"
    />
  );
}
