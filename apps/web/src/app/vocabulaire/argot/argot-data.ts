/**
 * Les dix mots de la page argot. Notes et exemples rédigés à la main, en français et en anglais.
 * `example` : la phrase japonaise, puis sa traduction.
 */
export type Lang = "en" | "fr";

export const registerLabels = {
  familier: { fr: "familier", en: "casual" },
  jeunes: { fr: "jeunes", en: "young people" },
  insultant: { fr: "insultant", en: "insulting" },
  "éviter au travail": { fr: "éviter au travail", en: "avoid at work" },
} as const;

export type Register = keyof typeof registerLabels;

export const words = [
  {
    word: "ヤバい",
    reading: "やばい",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "dangereux ; dingue, génial, très fort selon le ton",
      note: "Sens premier : « dangereux ». Aujourd'hui souvent positif (« trop bien ») ou négatif (« c'est grave ») selon l'intonation. Très courant chez les jeunes.",
      example: ["このラーメン、ヤバい！", "Ce ramen est dingue !"],
    },
    en: {
      meaning: "dangerous; awesome, crazy, intense depending on tone",
      note: "Original sense: “dangerous”. Today it is often positive (“awesome”) or negative (“that's bad”), depending on the intonation. Very common among young people.",
      example: ["このラーメン、ヤバい！", "This ramen is insane!"],
    },
  },
  {
    word: "めっちゃ",
    reading: "めっちゃ",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "très, trop",
      note: "Forme relâchée de とても. Se place devant un adjectif ou un verbe. Réservé à la conversation entre amis.",
      example: ["めっちゃ疲れた。", "Je suis crevé."],
    },
    en: {
      meaning: "very, so, super",
      note: "Casual form of とても. Goes before an adjective or a verb. Only for relaxed conversation between friends.",
      example: ["めっちゃ疲れた。", "I'm totally wiped out."],
    },
  },
  {
    word: "マジ",
    reading: "まじ",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "sérieux ? vraiment ? sans blague ?",
      note: "De 真面目 (sérieux). « マジ？ » sert à réagir. « マジで » veut dire « vraiment ».",
      example: ["マジで？", "Sans blague ?"],
    },
    en: {
      meaning: "seriously? really? no way?",
      note: "From 真面目 (serious). 「マジ？」 is a reaction. 「マジで」 means “really”.",
      example: ["マジで？", "No way, seriously?"],
    },
  },
  {
    word: "ガチ",
    reading: "がち",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "pour de vrai, à fond",
      note: "De 本気 (sérieux). Décrit une attitude sans compromis : « ガチで勉強する » = bosser à fond.",
      example: ["今回はガチで行くよ。", "Cette fois, on y va à fond."],
    },
    en: {
      meaning: "for real, all out",
      note: "From 本気 (serious). Describes an uncompromising attitude: 「ガチで勉強する」 = study like crazy.",
      example: ["今回はガチで行くよ。", "This time, we're going all out."],
    },
  },
  {
    word: "ムカつく",
    reading: "むかつく",
    registers: ["familier", "éviter au travail"] as Register[],
    fr: {
      meaning: "énerver, agacer",
      note: "Verbe familier. Se dit d'une personne ou d'une chose qui vous irrite. À ne pas employer envers un supérieur.",
      example: ["あの言い方、ムカつく。", "Sa façon de parler m'énerve."],
    },
    en: {
      meaning: "to annoy, to irritate",
      note: "Casual verb. Describes a person or thing that gets on your nerves. Don't use it toward a superior.",
      example: ["あの言い方、ムカつく。", "The way he talks really annoys me."],
    },
  },
  {
    word: "ウザい",
    reading: "うざい",
    registers: ["familier", "insultant"] as Register[],
    fr: {
      meaning: "pénible, relou",
      note: "Abréviation de « うざったい ». Se dit de quelqu'un ou de quelque chose de trop insistant. Assez dur : évitez-le avec quelqu'un que vous ne connaissez pas.",
      example: ["その話、もうウザい。", "Ce sujet me saoule, arrête."],
    },
    en: {
      meaning: "annoying, a pain",
      note: "Short for 「うざったい」. Describes someone or something too pushy. Quite harsh: avoid it with people you don't know.",
      example: ["その話、もうウザい。", "I'm sick of this topic, stop."],
    },
  },
  {
    word: "キモい",
    reading: "きもい",
    registers: ["familier", "insultant"] as Register[],
    fr: {
      meaning: "dégoûtant, glauque",
      note: "Abréviation de 気持ち悪い. Jugement brutal sur un aspect physique ou un comportement. Souvent lancé à la légère, mais ça blesse.",
      example: ["その虫、キモい！", "Cet insecte est dégoûtant !"],
    },
    en: {
      meaning: "gross, creepy",
      note: "Short for 気持ち悪い. A harsh judgment of a physical trait or a behavior. Often said lightly, but it hurts.",
      example: ["その虫、キモい！", "That bug is so gross!"],
    },
  },
  {
    word: "ビビる",
    reading: "びびる",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "avoir la trouille, se dégonfler",
      note: "Verbe familier en -る. Au passé : ビビった.",
      example: [
        "お化け屋敷でめっちゃビビった。",
        "J'ai eu une trouille bleue dans la maison hantée.",
      ],
    },
    en: {
      meaning: "to be scared, to chicken out",
      note: "Casual verb ending in -る. Past tense: ビビった.",
      example: ["お化け屋敷でめっちゃビビった。", "I was terrified in the haunted house."],
    },
  },
  {
    word: "ドタキャン",
    reading: "どたきゃん",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "annulation à la dernière minute",
      note: "Contraction de ドタバタ (la précipitation) et キャンセル. Se dit surtout d'un rendez-vous annulé au dernier moment.",
      example: ["彼にドタキャンされた。", "Il m'a posé un lapin à la dernière minute."],
    },
    en: {
      meaning: "last-minute cancellation",
      note: "Contraction of ドタバタ (rush) and キャンセル (cancel). Usually a meeting cancelled at the last minute.",
      example: ["彼にドタキャンされた。", "He cancelled on me at the last minute."],
    },
  },
  {
    word: "ぼっち",
    reading: "ぼっち",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "tout seul, sans amis",
      note: "Seul, isolé, souvent au sens de « sans personne avec qui manger ». On peut aussi s'en moquer soi-même : 「ぼっち飯」 = manger seul.",
      example: ["昼ごはんはぼっちで食べた。", "J'ai déjeuné tout seul."],
    },
    en: {
      meaning: "alone, with no friends",
      note: "Alone, isolated, often meaning “with no one to eat with”. People joke about themselves with it: 「ぼっち飯」 = eating alone.",
      example: ["昼ごはんはぼっちで食べた。", "I had lunch all by myself."],
    },
  },
];

export const copy = {
  fr: {
    kicker: "Argot japonais · 10 mots",
    intro:
      "Des mots familiers, qu'on entend dans la rue, à la télévision et dans les mangas. À employer entre amis, pas au travail ni avec des inconnus.",
    showReadings: "Afficher les lectures",
    hideReadings: "Masquer les lectures",
    seeDictionary: "Voir dans le dictionnaire",
    indexKicker: "Vocabulaire",
    indexTitle: "Vocabulaire",
    indexIntro: "Des listes de mots par thème, à parcourir comme un livre.",
    themeTitle: "Argot japonais",
    themeDescription: "Des mots familiers, avec leur registre et une phrase d'exemple.",
    wordCount: (n: number) => `${n} mots`,
  },
  en: {
    kicker: "Japanese slang · 10 words",
    intro:
      "Casual words you hear on the street, on TV and in manga. Use them with friends, not at work or with strangers.",
    showReadings: "Show readings",
    hideReadings: "Hide readings",
    seeDictionary: "See in the dictionary",
    indexKicker: "Vocabulary",
    indexTitle: "Vocabulary",
    indexIntro: "Word lists by theme, to browse like a book.",
    themeTitle: "Japanese slang",
    themeDescription: "Casual words, with their register and an example sentence.",
    wordCount: (n: number) => `${n} words`,
  },
} as const;
