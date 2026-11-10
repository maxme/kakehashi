import { fileURLToPath } from "node:url";

/** Raw dictionary files live in <repo>/data/raw (git-ignored). */
export const RAW_DIR = fileURLToPath(new URL("../../../data/raw/", import.meta.url));

export const SOURCES = {
  jmdict: { file: "JMdict.gz", url: "http://ftp.edrdg.org/pub/Nihongo/JMdict.gz" },
} as const;
