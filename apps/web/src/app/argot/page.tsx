import type { Metadata } from "next";

export const metadata: Metadata = { title: "Argot" };

const words = [
  {
    word: "ヤバい",
    reading: "やばい",
    romaji: "yabai",
    meaning: "dangereux ; dingue, génial, très fort selon le ton",
    note: "Sens premier : « dangereux ». Aujourd'hui souvent positif (« trop bien ») ou négatif (« c'est grave ») selon l'intonation. Très courant chez les jeunes.",
    example: { ja: "このラーメン、ヤバい！", fr: "Ce ramen est dingue !" },
  },
  {
    word: "めっちゃ",
    reading: "めっちゃ",
    romaji: "meccha",
    meaning: "très, trop",
    note: "Forme relâchée de とても. Se place devant un adjectif ou un verbe. Réservé à la conversation entre amis.",
    example: { ja: "めっちゃ疲れた。", fr: "Je suis crevé." },
  },
  {
    word: "マジ",
    reading: "まじ",
    romaji: "maji",
    meaning: "sérieux ? vraiment ? sans blague ?",
    note: "De 真面目 (sérieux). « マジ？ » sert à réagir. « マジで » veut dire « vraiment ».",
    example: { ja: "マジで？", fr: "Sans blague ?" },
  },
  {
    word: "ガチ",
    reading: "がち",
    romaji: "gachi",
    meaning: "pour de vrai, à fond",
    note: "De 本気 (sérieux). Décrit une attitude sans compromis : « ガチで勉強する » = bosser à fond.",
    example: { ja: "今回はガチで行くよ。", fr: "Cette fois, on y va à fond." },
  },
  {
    word: "ムカつく",
    reading: "むかつく",
    romaji: "mukatsuku",
    meaning: "énerver, agacer",
    note: "Verbe familier. Se dit d'une personne ou d'une chose qui vous irrite. À ne pas employer envers un supérieur.",
    example: { ja: "あの言い方、ムカつく。", fr: "Sa façon de parler m'énerve." },
  },
  {
    word: "ウザい",
    reading: "うざい",
    romaji: "uzai",
    meaning: "pénible, relou",
    note: "Abréviation de « うざったい ». Se dit de quelqu'un ou de quelque chose de trop insistant. Assez dur : évitez-le avec quelqu'un que vous ne connaissez pas.",
    example: { ja: "その話、もうウザい。", fr: "Ce sujet me saoule, arrête." },
  },
  {
    word: "キモい",
    reading: "きもい",
    romaji: "kimoi",
    meaning: "dégoûtant, glauque",
    note: "Abréviation de 気持ち悪い. Jugement brutal sur un aspect physique ou un comportement. Souvent lancé à la légère, mais ça blesse.",
    example: { ja: "その虫、キモい！", fr: "Cet insecte est dégoûtant !" },
  },
  {
    word: "ビビる",
    reading: "びびる",
    romaji: "bibiru",
    meaning: "avoir la trouille, se dégonfler",
    note: "Verbe familier en -る. Au passé : ビビった.",
    example: {
      ja: "お化け屋敷でめっちゃビビった。",
      fr: "J'ai eu une trouille bleue dans la maison hantée.",
    },
  },
  {
    word: "ドタキャン",
    reading: "どたきゃん",
    romaji: "dotakyan",
    meaning: "annulation à la dernière minute",
    note: "Contraction de ドタバタ (la précipitation) et キャンセル. Se dit surtout d'un rendez-vous annulé au dernier moment.",
    example: { ja: "彼にドタキャンされた。", fr: "Il m'a posé un lapin à la dernière minute." },
  },
  {
    word: "ぼっち",
    reading: "ぼっち",
    romaji: "bocchi",
    meaning: "tout seul, sans amis",
    note: "Seul, isolé, souvent au sens de « sans personne avec qui manger ». On peut aussi s'en moquer soi-même : 「ぼっち飯」 = manger seul.",
    example: { ja: "昼ごはんはぼっちで食べた。", fr: "J'ai déjeuné tout seul." },
  },
];

export default function ArgotPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-3 border-b border-line pb-6">
        <p className="text-sm text-muted">Argot japonais · 10 mots</p>
        <h1 className="text-3xl font-semibold">Argot</h1>
        <p className="text-muted">
          Des mots familiers, qu'on entend dans la rue, à la télévision et dans les mangas. À
          employer entre amis, pas au travail ni avec des inconnus.
        </p>
      </header>

      {words.map((w, i) => (
        <section key={w.romaji} className="space-y-3 border-b border-line pb-8 last:border-b-0">
          <p className="text-sm text-muted">{String(i + 1).padStart(2, "0")}</p>
          <h2 className="text-2xl font-semibold">
            <span lang="ja">{w.word}</span>{" "}
            <span className="text-base font-normal text-muted">
              <span lang="ja">{w.reading}</span> · {w.romaji}
            </span>
          </h2>
          <p>
            <span className="font-medium">{w.meaning}</span>
          </p>
          <p className="text-sm text-muted">{w.note}</p>
          <p className="rounded-2xl border border-line bg-surface p-4">
            <span lang="ja" className="block">
              {w.example.ja}
            </span>
            <span className="mt-1 block text-sm text-muted">{w.example.fr}</span>
          </p>
        </section>
      ))}
    </article>
  );
}
