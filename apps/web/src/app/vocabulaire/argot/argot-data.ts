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
    chapter: 1,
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
    chapter: 1,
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
    word: "ガチ",
    chapter: 1,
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
    word: "チョー",
    chapter: 1,
    reading: "ちょー",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "très, super",
      note: "Forme relâchée de 超. Se place devant un adjectif. Un peu daté, on l'entend surtout chez les quarantenaires.",
      example: ["チョー楽しい！", "C'est trop marrant !"],
    },
    en: {
      meaning: "very, super",
      note: "Casual form of 超. Goes before an adjective. A little dated now; you hear it most from people in their forties.",
      example: ["チョー楽しい！", "That's so much fun!"],
    },
  },
  {
    word: "ハンパない",
    chapter: 1,
    reading: "はんぱない",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "incroyable, énorme",
      note: "De 半端ない (pas à moitié). Se dit de quelque chose d'impressionnant, en bien ou en mal.",
      example: ["この量、ハンパない。", "Cette quantité est énorme."],
    },
    en: {
      meaning: "incredible, huge",
      note: "From 半端ない (not half-hearted). Something impressive, good or bad.",
      example: ["この量、ハンパない。", "This amount is insane."],
    },
  },
  {
    word: "えぐい",
    chapter: 1,
    reading: "えぐい",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "très dur, très fort",
      note: "Se dit de quelque chose d'impressionnant, souvent choquant : une scène violente, un prix ou un exploit incroyable.",
      example: ["あの映画、えぐい。", "Ce film est trop dur."],
    },
    en: {
      meaning: "brutal, insane",
      note: "Said of something impressive and often shocking: a violent scene, an incredible price or feat.",
      example: ["あの映画、えぐい。", "That movie is brutal."],
    },
  },
  {
    word: "神",
    chapter: 1,
    reading: "かみ",
    registers: ["jeunes"] as Register[],
    fr: {
      meaning: "génial, au-dessus de tout",
      note: "Littéralement « dieu ». Sur internet, dit d'une chose exceptionnelle : 神回 = épisode génial.",
      example: ["この回、神だった。", "Cet épisode était génial."],
    },
    en: {
      meaning: "godlike, amazing",
      note: "Literally “god”. Online, said of something exceptional: 神回 = a brilliant episode.",
      example: ["この回、神だった。", "That episode was godlike."],
    },
  },
  {
    word: "ガッツリ",
    chapter: 1,
    reading: "がっつり",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "à fond, copieux",
      note: "Dit d'un repas copieux, ou d'un travail qu'on fait à fond. Très courant au quotidien.",
      example: ["ガッツリ食べたい。", "J'ai envie d'un bon gros repas."],
    },
    en: {
      meaning: "big, full-on",
      note: "Said of a hearty meal, or of work done wholeheartedly. Very common in everyday speech.",
      example: ["ガッツリ食べたい。", "I want a big, hearty meal."],
    },
  },
  {
    word: "マジ",
    chapter: 2,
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
    word: "うける",
    chapter: 2,
    reading: "うける",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "trop drôle, ça fait rire",
      note: "Verbe familier : « ça me fait rire ». Se dit d'une blague, d'un gag, d'une situation.",
      example: ["そのネタ、うける。", "Ce gag me fait trop rire."],
    },
    en: {
      meaning: "that's hilarious",
      note: "Casual verb: “that cracks me up”. Said about a joke, a gag or a situation.",
      example: ["そのネタ、うける。", "That joke cracks me up."],
    },
  },
  {
    word: "ドン引き",
    chapter: 2,
    reading: "どんびき",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "consterner, choquer",
      note: "De 引く (reculer). Être choqué au point de prendre ses distances devant le comportement de quelqu'un.",
      example: [
        "彼の告白にみんなドン引きした。",
        "Tout le monde a été consterné par sa déclaration.",
      ],
    },
    en: {
      meaning: "to be horrified",
      note: "From 引く (to pull back). Being so shocked by someone's behavior that you back off.",
      example: ["彼の告白にみんなドン引きした。", "Everyone was horrified by his confession."],
    },
  },
  {
    word: "草",
    chapter: 2,
    reading: "くさ",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "mdr, trop drôle",
      note: "Sur internet, 草 remplace « w » (de warai, rire). Ça veut dire « lol ». Un peu vieilli chez les plus jeunes.",
      example: ["それ、草。", "Mdr, trop drôle."],
    },
    en: {
      meaning: "lol",
      note: "Online, 草 (grass) stands for “w” (from warai, laughing): “lol”. A little old-fashioned for the youngest users.",
      example: ["それ、草。", "LOL, that's hilarious."],
    },
  },
  {
    word: "乙",
    chapter: 2,
    reading: "おつ",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "bien joué, merci pour le boulot",
      note: "Sur internet et entre amis : formule de remerciement pour un effort. À dire à la fin d'une partie ou d'une tâche.",
      example: ["お疲れ、乙！", "Bien joué, merci pour ton taf !"],
    },
    en: {
      meaning: "nice work, thanks",
      note: "Online and among friends: a thank-you for an effort. Said at the end of a game or a task.",
      example: ["お疲れ、乙！", "Good work, thanks!"],
    },
  },
  {
    word: "ビミョー",
    chapter: 2,
    reading: "びみょー",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "bof, mitigé",
      note: "De 微妙 (subtil, délicat). Ni bien ni mal, plutôt décevant. Prononcé avec un son allongé.",
      example: ["あの映画、ビミョーだった。", "Ce film était bof."],
    },
    en: {
      meaning: "meh, so-so",
      note: "From 微妙 (subtle). Neither good nor bad, a little disappointing. Often drawn out in speech.",
      example: ["あの映画、ビミョーだった。", "That movie was meh."],
    },
  },
  {
    word: "ムカつく",
    chapter: 3,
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
    word: "ビビる",
    chapter: 3,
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
    word: "だるい",
    chapter: 3,
    reading: "だるい",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "mou, épuisé, relou",
      note: "Sensation de fatigue et de lassitude, physique ou morale. Se dit aussi d'une tâche pénible.",
      example: ["月曜日はだるい。", "Le lundi, je suis vraiment mou."],
    },
    en: {
      meaning: "sluggish, drained",
      note: "A feeling of tiredness and weariness, physical or mental. Also said of a tedious task.",
      example: ["月曜日はだるい。", "Mondays leave me totally drained."],
    },
  },
  {
    word: "しんどい",
    chapter: 3,
    reading: "しんどい",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "épuisant, pénible",
      note: "Très fatigant, physiquement ou moralement. Très courant, y compris au travail en parlant de soi.",
      example: ["この仕事、しんどい。", "Ce boulot est épuisant."],
    },
    en: {
      meaning: "exhausting, tough",
      note: "Very tiring, physically or emotionally. Very common, including at work when talking about yourself.",
      example: ["この仕事、しんどい。", "This job is exhausting."],
    },
  },
  {
    word: "エモい",
    chapter: 3,
    reading: "えもい",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "nostalgique, touchant",
      note: "De 〜 emotional. Se dit d'une chose qui touche, qui rappelle des souvenirs, qui donne un sentiment doux-amer.",
      example: ["この曲、エモい。", "Cette chanson me remue."],
    },
    en: {
      meaning: "nostalgic, moving",
      note: "From “emotional”. Said of something touching, that brings back memories, with a bittersweet feeling.",
      example: ["この曲、エモい。", "This song is so emotional."],
    },
  },
  {
    word: "ひよる",
    chapter: 3,
    reading: "ひよる",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "se dégonfler, reculer",
      note: "De ひよこ (poussin). Renoncer ou reculer au dernier moment par peur. Proche de ビビる.",
      example: ["直前でひよった。", "J'ai flanché au dernier moment."],
    },
    en: {
      meaning: "to chicken out",
      note: "From ひよこ (chick). Backing out at the last minute out of fear. Close to ビビる.",
      example: ["直前でひよった。", "I chickened out at the last minute."],
    },
  },
  {
    word: "イラッとする",
    chapter: 3,
    reading: "いらっとする",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "agacer un peu",
      note: "Irritation soudaine, moins forte que ムカつく.",
      example: ["その態度、イラッとする。", "Cette attitude m'agace."],
    },
    en: {
      meaning: "to get irritated",
      note: "A sudden irritation, milder than ムカつく.",
      example: ["その態度、イラッとする。", "That attitude gets on my nerves."],
    },
  },
  {
    word: "萎える",
    chapter: 3,
    reading: "なえる",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "ça coupe l'envie",
      note: "Perdre sa motivation ou son envie d'un coup, à cause d'une chose qui gâche le moment.",
      example: ["雨で萎えた。", "La pluie m'a coupé l'envie."],
    },
    en: {
      meaning: "to lose motivation",
      note: "Suddenly losing your drive or desire because something spoils the moment.",
      example: ["雨で萎えた。", "The rain killed my mood."],
    },
  },
  {
    word: "ウザい",
    chapter: 4,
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
    chapter: 4,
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
    word: "ダサい",
    chapter: 4,
    reading: "ださい",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "moche, ringard, pas cool",
      note: "Se dit d'un vêtement, d'un goût ou d'une attitude jugés peu à la mode. Assez direct, à dire entre amis.",
      example: ["その服、ダサくない？", "Tu trouves pas ça moche, ce look ?"],
    },
    en: {
      meaning: "lame, uncool",
      note: "Said of clothes, taste or behavior judged not stylish. Fairly direct, say it between friends.",
      example: ["その服、ダサくない？", "Isn't that outfit lame?"],
    },
  },
  {
    word: "イケてる",
    chapter: 4,
    reading: "いけてる",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "stylé, cool",
      note: "Le contraire, イケてない, veut dire « nul, pas cool ». Très employé par les jeunes.",
      example: ["あの店、イケてるね。", "Ce magasin est stylé, hein."],
    },
    en: {
      meaning: "cool, stylish",
      note: "The opposite, イケてない, means “lame”. Very common among young people.",
      example: ["あの店、イケてるね。", "That place is really cool."],
    },
  },
  {
    word: "うっせえ",
    chapter: 4,
    reading: "うっせえ",
    registers: ["familier", "insultant"] as Register[],
    fr: {
      meaning: "la ferme !",
      note: "Forme brutale de うるさい (bruyant). Vulgaire : à ne jamais dire à un aîné ni à un inconnu.",
      example: ["うっせえ、黙れ。", "Ta gueule, tais-toi."],
    },
    en: {
      meaning: "shut up",
      note: "Rough form of うるさい (noisy). Vulgar: never say it to an elder or a stranger.",
      example: ["うっせえ、黙れ。", "Shut up, quit it."],
    },
  },
  {
    word: "あほ",
    chapter: 4,
    reading: "あほ",
    registers: ["familier", "insultant"] as Register[],
    fr: {
      meaning: "idiot, abruti",
      note: "Surtout à Kansai. Injure légère entre amis, mais blessante. À éviter avec quelqu'un qu'on ne connaît pas.",
      example: ["あほか、お前は。", "T'es bête ou quoi ?"],
    },
    en: {
      meaning: "idiot",
      note: "Mostly used in Kansai. A mild insult between friends, but it stings. Avoid it with people you don't know.",
      example: ["あほか、お前は。", "Are you an idiot or what?"],
    },
  },
  {
    word: "ガラ悪い",
    chapter: 4,
    reading: "がらわるい",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "mauvais genre, peu fréquentable",
      note: "Se dit de personnes qui ont l'air agressives ou louches, ou d'un endroit mal fréquenté.",
      example: ["あの人たち、ガラ悪い。", "Ces gens ont une sale allure."],
    },
    en: {
      meaning: "rough-looking",
      note: "Said of people who look aggressive or shady, or of a rough place.",
      example: ["あの人たち、ガラ悪い。", "Those people look rough."],
    },
  },
  {
    word: "ウェイ系",
    chapter: 4,
    reading: "うぇいけい",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "fêtards bruyants",
      note: "Jeunes qui sortent en bande, fort et souvent entre eux. Terme souvent moqueur.",
      example: ["あいつら、ウェイ系だね。", "Eux, ce sont des fêtards bruyants."],
    },
    en: {
      meaning: "loud party crowd",
      note: "Young people who go out in loud groups. Often used mockingly.",
      example: ["あいつら、ウェイ系だね。", "Those guys are the loud party type."],
    },
  },
  {
    word: "大口を叩く",
    chapter: 4,
    reading: "おおぐちをたたく",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "se vanter, fanfaronner",
      note: "Parler de façon exagérée, promettre plus qu'on ne peut faire.",
      example: ["また大口叩いてる。", "Il se vante encore."],
    },
    en: {
      meaning: "to talk big",
      note: "Speaking in an exaggerated way, promising more than you can deliver.",
      example: ["また大口叩いてる。", "He's talking big again."],
    },
  },
  {
    word: "ドヤる",
    chapter: 4,
    reading: "どやる",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "se pavaner, étaler sa fierté",
      note: "De どや顔 (l'air fier). Montrer sa fierté d'une réussite, parfois avec arrogance.",
      example: ["テストで満点、ドヤった。", "Il a eu 20 à l'examen et s'est pavané."],
    },
    en: {
      meaning: "to show off",
      note: "From どや顔 (smug face). Showing off a success, sometimes arrogantly.",
      example: ["テストで満点、ドヤった。", "He aced the test and showed off."],
    },
  },
  {
    word: "ヘタレ",
    chapter: 4,
    reading: "へたれ",
    registers: ["familier", "insultant"] as Register[],
    fr: {
      meaning: "mauviette, froussard",
      note: "Personne peureuse ou qui manque de courage. Insultant : à dire seulement entre amis, pour rire.",
      example: ["あいつはヘタレだ。", "Il est trouillard."],
    },
    en: {
      meaning: "wimp, coward",
      note: "Someone timid or lacking courage. Insulting: only say it among friends, as a joke.",
      example: ["あいつはヘタレだ。", "He's such a wimp."],
    },
  },
  {
    word: "ドタキャン",
    chapter: 5,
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
    chapter: 5,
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
  {
    word: "バックレる",
    chapter: 5,
    reading: "ばっくれる",
    registers: ["familier", "éviter au travail"] as Register[],
    fr: {
      meaning: "faire faux bond, disparaître",
      note: "Ne pas venir à un rendez-vous ou à son travail, et ne pas prévenir. Très mal vu au travail.",
      example: ["バイトをバックレた。", "J'ai planté mon job sans prévenir."],
    },
    en: {
      meaning: "to ghost, to no-show",
      note: "Not showing up to a job or a meeting and not saying anything. Frowned upon at work.",
      example: ["バイトをバックレた。", "I just no-showed my part-time job."],
    },
  },
  {
    word: "ガン無視",
    chapter: 5,
    reading: "がんむし",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "ignorer complètement",
      note: "ガン (très, fort) + 無視 (ignorer). Faire comme si quelqu'un n'existait pas. Blessant.",
      example: ["ガン無視された。", "Il m'a complètement ignoré."],
    },
    en: {
      meaning: "to completely ignore",
      note: "ガン (very) + 無視 (ignoring). Acting as if someone doesn't exist. Hurtful.",
      example: ["ガン無視された。", "He totally ignored me."],
    },
  },
  {
    word: "既読スルー",
    chapter: 5,
    reading: "きどくスルー",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "lire sans répondre",
      note: "既読 (message lu) + スルー (passer). Voir qu'un message a été lu, sans réponse. Source de malentendus.",
      example: ["既読スルーされた。", "Il a lu mon message sans répondre."],
    },
    en: {
      meaning: "read and ignored",
      note: "既読 (read) + スルー (pass over). Seeing that a message was read with no reply. A common source of misunderstanding.",
      example: ["既読スルーされた。", "They read my message and didn't reply."],
    },
  },
  {
    word: "なう",
    chapter: 5,
    reading: "なう",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "maintenant, là",
      note: "De « now ». Ajouté après un lieu ou une action pour dire qu'on la fait en ce moment, surtout sur internet.",
      example: ["今、駅なう。", "Je suis à la gare, là, maintenant."],
    },
    en: {
      meaning: "right now",
      note: "From “now”. Added after a place or an action to say you're doing it this very moment, mostly online.",
      example: ["今、駅なう。", "I'm at the station right now."],
    },
  },
  {
    word: "ワンチャン",
    chapter: 5,
    reading: "わんちゃん",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "une chance, peut-être",
      note: "De ワンチャンス (une chance). Une petite possibilité, souvent espérée.",
      example: ["ワンチャン、間に合うかも。", "Il y a peut-être moyen d'arriver à temps."],
    },
    en: {
      meaning: "a shot, a chance",
      note: "From ワンチャンス (one chance). A small possibility, often a hopeful one.",
      example: ["ワンチャン、間に合うかも。", "There's a shot we'll make it on time."],
    },
  },
  {
    word: "ゴリ押し",
    chapter: 5,
    reading: "ごりおし",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "passer en force",
      note: "Imposer son avis ou sa décision en insistant, sans tenir compte des autres.",
      example: ["ゴリ押しで決めた。", "Il a imposé sa décision en force."],
    },
    en: {
      meaning: "to force through",
      note: "Pushing your view or decision through by insisting, ignoring others.",
      example: ["ゴリ押しで決めた。", "He forced the decision through."],
    },
  },
  {
    word: "寝落ち",
    chapter: 5,
    reading: "ねおち",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "s'endormir en plein échange",
      note: "S'endormir pendant un appel, une partie en ligne ou une conversation.",
      example: ["通話中に寝落ちした。", "Je me suis endormi pendant l'appel."],
    },
    en: {
      meaning: "to fall asleep mid-call",
      note: "Falling asleep during a call, an online game or a chat.",
      example: ["通話中に寝落ちした。", "I fell asleep during the call."],
    },
  },
  {
    word: "ダル絡み",
    chapter: 5,
    reading: "だるからみ",
    registers: ["familier", "éviter au travail"] as Register[],
    fr: {
      meaning: "importuner, s'accrocher à quelqu'un",
      note: "Insister lourdement auprès de quelqu'un, surtout quand il est ivre ou ennuyé. Très désagréable.",
      example: ["酔っ払いにダル絡みされた。", "Un ivrogne s'est accroché à moi."],
    },
    en: {
      meaning: "to pester",
      note: "Pestering someone heavily, especially when they are drunk or annoyed. Very unpleasant.",
      example: ["酔っ払いにダル絡みされた。", "A drunk guy kept pestering me."],
    },
  },
  {
    word: "パクる",
    chapter: 6,
    reading: "ぱくる",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "piquer, copier",
      note: "De パクリ (copie). Prendre une idée, une chose ou un passage sans demander. Peut être une accusation sérieuse.",
      example: ["アイデアをパクられた。", "Quelqu'un m'a piqué mon idée."],
    },
    en: {
      meaning: "to steal, to copy",
      note: "From パクリ (copy). Taking an idea or a thing without asking. Can be a serious accusation.",
      example: ["アイデアをパクられた。", "Someone stole my idea."],
    },
  },
  {
    word: "サボる",
    chapter: 6,
    reading: "さぼる",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "sécher, flemmarder",
      note: "De サボタージュ (sabotage). Ne pas aller à un cours ou au travail, ou ne rien faire alors qu'on devrait.",
      example: ["授業をサボった。", "J'ai séché le cours."],
    },
    en: {
      meaning: "to skip, to slack off",
      note: "From サボタージュ (sabotage). Skipping a class or work, or doing nothing when you should.",
      example: ["授業をサボった。", "I skipped class."],
    },
  },
  {
    word: "推し",
    chapter: 6,
    reading: "おし",
    registers: ["jeunes"] as Register[],
    fr: {
      meaning: "chouchou, coup de cœur",
      note: "Personne (idole, acteur, personnage) qu'on soutient et qu'on suit avec ferveur. Issu du vocabulaire des fans.",
      example: ["私の推しはこの子です。", "Mon chouchou, c'est elle."],
    },
    en: {
      meaning: "favorite, bias",
      note: "A person (idol, actor, character) you support with passion. From fan vocabulary.",
      example: ["私の推しはこの子です。", "My favorite is this girl."],
    },
  },
  {
    word: "爆食",
    chapter: 6,
    reading: "ばくしょく",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "manger énormément",
      note: "De 爆 (explosif, énorme) + 食 (manger). Manger beaucoup, souvent trop, sans se retenir.",
      example: ["昨日は爆食した。", "Hier, j'ai trop mangé."],
    },
    en: {
      meaning: "to stuff oneself",
      note: "From 爆 (explosive, huge) + 食 (eat). Eating a lot, often too much, without holding back.",
      example: ["昨日は爆食した。", "I stuffed myself yesterday."],
    },
  },
  {
    word: "ぼったくり",
    chapter: 6,
    reading: "ぼったくり",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "arnaque, prix abusif",
      note: "Vente à un prix bien trop élevé. Se dit d'un bar, d'un taxi, d'un restaurant. Mot très courant.",
      example: ["この店はぼったくりだ。", "Ce magasin nous fait payer trop cher."],
    },
    en: {
      meaning: "rip-off",
      note: "Selling at a price far too high. Said of a bar, a taxi or a restaurant. Very common.",
      example: ["この店はぼったくりだ。", "This place is a total rip-off."],
    },
  },
  {
    word: "ぶっちゃけ",
    chapter: 6,
    reading: "ぶっちゃけ",
    registers: ["familier"] as Register[],
    fr: {
      meaning: "franchement, à vrai dire",
      note: "Avant de dire ce qu'on pense vraiment, sans détour.",
      example: ["ぶっちゃけ、もう無理。", "Franchement, je n'en peux plus."],
    },
    en: {
      meaning: "honestly, frankly",
      note: "Before saying what you really think, without beating around the bush.",
      example: ["ぶっちゃけ、もう無理。", "Honestly, I can't take it anymore."],
    },
  },
  {
    word: "っす",
    chapter: 6,
    reading: "っす",
    registers: ["familier", "jeunes"] as Register[],
    fr: {
      meaning: "ouais, c'est noté",
      note: "Forme relâchée de です, dite surtout par les jeunes hommes. Ton décontracté, poli sans être formel.",
      example: ["了解っす。", "Ok, c'est noté."],
    },
    en: {
      meaning: "yep, got it",
      note: "Casual form of です, mostly used by young men. Relaxed, polite without being formal.",
      example: ["了解っす。", "Got it, will do."],
    },
  },
];

/** Chapters of the argot list, shown in order. Each word belongs to one chapter. */
export const chapters = [
  {
    id: 1,
    title: { fr: "Intensifs", en: "Intensifiers" },
    intro: {
      fr: "Pour dire très, trop ou « énorme ». Ces mots renforcent une phrase.",
      en: "To say very, too much or “huge”. These words boost a sentence.",
    },
  },
  {
    id: 2,
    title: { fr: "Réactions", en: "Reactions" },
    intro: {
      fr: "Ce qu'on répond à une nouvelle, une blague ou une remarque.",
      en: "What you say back to news, a joke or a remark.",
    },
  },
  {
    id: 3,
    title: { fr: "Émotions", en: "Feelings" },
    intro: {
      fr: "Être énervé, fatigué, touché ou découragé, en langage de la rue.",
      en: "Being annoyed, tired, moved or discouraged, in street talk.",
    },
  },
  {
    id: 4,
    title: { fr: "Gens et caractères", en: "People and personalities" },
    intro: {
      fr: "Des jugements sur les gens, leur style ou leur comportement. Souvent blessants : à manier avec précaution.",
      en: "Judgments about people, their style or behavior. Often hurtful: use with care.",
    },
  },
  {
    id: 5,
    title: { fr: "Entre amis et sorties", en: "Friends and outings" },
    intro: {
      fr: "Plans annulés, messages ignorés, sorties ratées.",
      en: "Cancelled plans, ignored messages, outings gone wrong.",
    },
  },
  {
    id: 6,
    title: { fr: "Vie quotidienne", en: "Everyday life" },
    intro: {
      fr: "Argent, travail, loisirs et fans.",
      en: "Money, work, hobbies and fans.",
    },
  },
] as const;

/** The chapters on each page of the list: 22 words, then 28. */
export const pages = [
  [1, 2, 3],
  [4, 5, 6],
] as const;

export const copy = {
  fr: {
    kicker: (n: number) => `Argot japonais · ${n} mots`,
    page: "Page",
    chapter: "Chapitre",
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
    kicker: (n: number) => `Japanese slang · ${n} words`,
    page: "Page",
    chapter: "Chapter",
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
