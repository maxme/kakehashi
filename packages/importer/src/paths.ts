import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** Raw dictionary files live in <repo>/data/raw (git-ignored): only for sources not in the mirror. */
export const RAW_DIR = fileURLToPath(new URL("../../../data/raw/", import.meta.url));

/**
 * Copies of source files that GitHub Actions runners cannot download (ftp.edrdg.org, Tatoeba,
 * NINJAL, Jiten), committed in the repo. The importer reads them from here.
 */
export const MIRROR_DIR = fileURLToPath(new URL("../../../data/mirror/", import.meta.url));

/** Where a source file is read from: its committed copy in data/mirror, else data/raw. */
export const sourcePath = (file: string): string => {
  const mirror = join(MIRROR_DIR, file);
  return existsSync(mirror) ? mirror : join(RAW_DIR, file);
};

/** Saved machine translations live in <repo>/data/translations (versioned). */
export const TRANSLATIONS_DIR = fileURLToPath(
  new URL("../../../data/translations/", import.meta.url),
);

/**
 * Word frequency lists, as zip archives in data/mirror (committed) or downloaded to data/raw by
 * download-frequency.ts when missing. The importer reads the entries inside them with `unzip -p`.
 * BCCWJ: NINJAL, free for research and education. Jiten: CC BY-SA 4.0.
 */
export const FREQUENCY_SOURCES = {
  bccwj: {
    url: "https://clrd.ninjal.ac.jp/bccwj/data-files/frequency-list/BCCWJ-main_goihyo.zip",
    zip: "bccwj/BCCWJ-main_goihyo.zip",
  },
  anime: {
    url: "https://api.jiten.moe/api/frequency-list/download?downloadType=yomitan&mediaType=1",
    zip: "jiten/anime.zip",
  },
  novel: {
    url: "https://api.jiten.moe/api/frequency-list/download?downloadType=yomitan&mediaType=4",
    zip: "jiten/novel.zip",
  },
} as const;

/** BCCWJ word list (NINJAL): the entry BCCWJ_ENTRY of the BCCWJ zip. UTF-16 text. */
export const BCCWJ_ENTRY = "2_BCCWJ/BCCWJ.txt";

/** Jiten's Yomitan lists: the entry JITEN_ENTRY of each Jiten zip. */
export const JITEN_FILES = {
  anime: FREQUENCY_SOURCES.anime.zip,
  novel: FREQUENCY_SOURCES.novel.zip,
} as const;
export const JITEN_ENTRY = "term_meta_bank_1.json";

/** Ids of Wiktionary idioms start here: above every JMdict id (they stop near 10 million). */
export const WIKTIONARY_ID_BASE = 1_000_000_000;

export const SOURCES = {
  // ja.wiktionary articles (CC BY-SA): idioms and proverbs with Japanese definitions.
  jawiktionary: {
    file: "jawiktionary-pages-articles.xml.bz2",
    url: "https://dumps.wikimedia.org/jawiktionary/latest/jawiktionary-latest-pages-articles.xml.bz2",
  },
  jmdict: { file: "JMdict.gz", url: "http://ftp.edrdg.org/pub/Nihongo/JMdict.gz" },
  // Furigana per word (CC BY-SA, same licence as JMdict): where each kanji's reading is.
  jmdictFurigana: {
    file: "JmdictFurigana.txt",
    url: "https://github.com/Doublevil/JmdictFurigana/releases/download/2.3.1%2B2026-10-25/JmdictFurigana.txt",
  },
  kanjidic: { file: "kanjidic2.xml.gz", url: "http://www.edrdg.org/kanjidic/kanjidic2.xml.gz" },
  kanjivg: {
    file: "kanjivg.xml.gz",
    url: "https://github.com/KanjiVG/kanjivg/releases/download/r20260714/kanjivg-20260714.xml.gz",
  },
  // Tatoeba example sentences (CC BY 2.0 FR).
  tatoebaIndex: {
    file: "jpn_indices.tar.bz2",
    url: "https://downloads.tatoeba.org/exports/jpn_indices.tar.bz2",
  },
  tatoebaJpn: {
    file: "jpn_sentences.tsv.bz2",
    url: "https://downloads.tatoeba.org/exports/per_language/jpn/jpn_sentences.tsv.bz2",
  },
  tatoebaEng: {
    file: "eng_sentences.tsv.bz2",
    url: "https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2",
  },
  tatoebaFra: {
    file: "fra_sentences.tsv.bz2",
    url: "https://downloads.tatoeba.org/exports/per_language/fra/fra_sentences.tsv.bz2",
  },
  tatoebaEngFraLinks: {
    file: "eng-fra_links.tsv.bz2",
    url: "https://downloads.tatoeba.org/exports/per_language/eng/eng-fra_links.tsv.bz2",
  },
  tatoebaJpnFraLinks: {
    file: "jpn-fra_links.tsv.bz2",
    url: "https://downloads.tatoeba.org/exports/per_language/jpn/jpn-fra_links.tsv.bz2",
  },
} as const;
