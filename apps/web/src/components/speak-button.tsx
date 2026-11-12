"use client";

import type { Lang } from "@kakehashi/core";
import { type ReactNode, useEffect, useState } from "react";
import { messages } from "@/lib/i18n";

// Prefer the standard, natural-sounding voices (macOS also ships playful ones: Eddy, Grandma…).
const STANDARD_VOICES = /kyoko|otoya|hattori|o-ren|google|microsoft|nanami|haruka|ayumi|ichiro/i;
const voiceScore = (v: SpeechSynthesisVoice) =>
  (/enhanced|premium|natural|neural/i.test(v.name) ? 2 : 0) +
  (STANDARD_VOICES.test(v.name) ? 4 : 0) +
  (v.lang === "ja-JP" ? 1 : 0);

/** The browser's Japanese voice, once the voice list has loaded (null: none available). */
function useJapaneseVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("ja"));
      setVoice(voices.sort((a, b) => voiceScore(b) - voiceScore(a))[0] ?? null);
    };
    pick();
    window.speechSynthesis.addEventListener("voiceschanged", pick);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", pick);
  }, []);
  return voice;
}

/**
 * Reads Japanese text aloud with the browser's speech synthesis. Hidden when the browser
 * has no Japanese voice. With children, the children themselves are the button.
 */
export function SpeakButton({
  text,
  children,
  lang,
}: {
  text: string;
  children?: ReactNode;
  lang: Lang;
}) {
  const m = messages(lang);
  const voice = useJapaneseVoice();
  const [speaking, setSpeaking] = useState(false);
  if (!voice) return children ?? null;

  const speak = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) return setSpeaking(false);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  };

  const icon = (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-4 shrink-0 fill-none stroke-current stroke-2 ${speaking ? "text-accent" : ""}`}
    >
      <path d="M11 5 6 9H3v6h3l5 4z" strokeLinejoin="round" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />
    </svg>
  );

  return (
    <button
      type="button"
      onClick={speak}
      title={speaking ? m.audio.stop : m.audio.listen}
      aria-label={children ? undefined : m.audio.listenTo(text)}
      className={
        children
          ? "group inline-flex items-center gap-1 rounded hover:text-accent"
          : "inline-flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-line/60 hover:text-accent"
      }
    >
      {children}
      {children ? (
        <span className="text-muted opacity-50 transition group-hover:text-accent group-hover:opacity-100">
          {icon}
        </span>
      ) : (
        icon
      )}
    </button>
  );
}
