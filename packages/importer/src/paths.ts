import { fileURLToPath } from "node:url";

/** Raw dictionary files live in <repo>/data/raw (git-ignored). */
export const RAW_DIR = fileURLToPath(new URL("../../../data/raw/", import.meta.url));

export const SOURCES = {
  jmdict: { file: "JMdict.gz", url: "http://ftp.edrdg.org/pub/Nihongo/JMdict.gz" },
  kanjidic: { file: "kanjidic2.xml.gz", url: "http://www.edrdg.org/kanjidic/kanjidic2.xml.gz" },
  kanjivg: {
    file: "kanjivg.xml.gz",
    url: "https://github.com/KanjiVG/kanjivg/releases/download/r20260714/kanjivg-20260714.xml.gz",
  },
} as const;
