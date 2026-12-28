import type { Theme } from "./types";

export const theme: Theme = {
  slug: "kansai-dialect",
  heading: "関西弁",
  title: { fr: "Dialecte du Kansai", en: "Kansai dialect" },
  description: {
    fr: "Mots et tournures de la région d'Osaka et de Kyoto.",
    en: "Words and phrases from the Osaka and Kyoto region.",
  },
  intro: {
    fr: "Dans les rues d'Osaka et de Kyoto, le japonais change de musique : voici les mots et les tournures qu'on y entend, du premier bonjour à la dernière réplique.",
    en: "On the streets of Osaka and Kyoto, Japanese takes on a different tune: here are the words and phrases you'll hear, from the first hello to the final comeback.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Salutations et remerciements", en: "Greetings and thanks" },
      intro: {
        fr: "Saluer, remercier, s'excuser, acquiescer : les petits mots qui ouvrent et ferment une conversation.",
        en: "Saying hello, thanks, sorry or yes: the little words that open and close a conversation.",
      },
    },
    {
      id: 2,
      title: { fr: "Mots de tous les jours", en: "Everyday words" },
      intro: {
        fr: "Au marché, à la maison, dans la rue : les mots qui remplacent ceux du japonais standard.",
        en: "At the market, at home, in the street: the words that replace their standard Japanese counterparts.",
      },
    },
    {
      id: 3,
      title: { fr: "Tournures", en: "Phrases" },
      intro: {
        fr: "Les fins de phrase et les formes verbales qui font reconnaître le Kansai dès les premiers mots.",
        en: "The sentence endings and verb forms that give Kansai speech away from the first few words.",
      },
    },
    {
      id: 4,
      title: { fr: "Ton de la conversation", en: "Tone of conversation" },
      intro: {
        fr: "Douter, nuancer, taquiner, couper court : tout est dans le ton.",
        en: "Doubting, hedging, teasing, cutting things short: it's all in the tone.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "おおきに",
      chapter: 1,
      reading: "おおきに",
      exampleReading: "てつだってくれて、おおきに。",
      fr: {
        meaning: "merci, merci bien",
        note: "Un merci chaleureux, qu'on associe surtout aux commerçants et aux personnes âgées. Les plus jeunes disent plutôt ありがとう.",
        example: ["手伝ってくれて、おおきに。", "Merci de m'avoir donné un coup de main."],
      },
      en: {
        meaning: "thanks, thank you",
        note: "A warm thank-you, mostly associated with shopkeepers and older people. Younger speakers tend to say ありがとう.",
        example: ["手伝ってくれて、おおきに。", "Thanks for giving me a hand."],
      },
    },
    {
      word: "まいど",
      chapter: 1,
      reading: "まいど",
      exampleReading: "まいど！きょうはなんにしましょ？",
      fr: {
        meaning: "bonjour (entre habitués)",
        note: "Salut des commerçants à leurs clients, ou entre gens qui travaillent ensemble. On entend aussi まいどおおきに, qui ajoute un merci.",
        example: [
          "まいど！今日は何にしましょ？",
          "Bonjour ! Qu'est-ce que je vous sers aujourd'hui ?",
        ],
      },
      en: {
        meaning: "hello (to a regular)",
        note: "How shopkeepers greet customers, or how people who do business together say hello. You also hear まいどおおきに, which adds a thank-you.",
        example: ["まいど！今日は何にしましょ？", "Hello there! What can I get you today?"],
      },
    },
    {
      word: "おはようさん",
      chapter: 1,
      reading: "おはようさん",
      exampleReading: "おはようさん。きょうもさむいなあ。",
      fr: {
        meaning: "bonjour (le matin)",
        note: "おはよう rendu plus chaleureux par さん. Se dit entre voisins ou collègues, plutôt chez les gens d'un certain âge.",
        example: ["おはようさん。今日も寒いなあ。", "Bonjour ! Il fait encore froid, aujourd'hui."],
      },
      en: {
        meaning: "good morning",
        note: "おはよう made friendlier with さん. Said between neighbors or coworkers, mostly by older speakers.",
        example: ["おはようさん。今日も寒いなあ。", "Morning! Cold again today, isn't it?"],
      },
    },
    {
      word: "ほな",
      chapter: 1,
      reading: "ほな",
      exampleReading: "ほな、またあした。",
      fr: {
        meaning: "bon, alors",
        note: "L'équivalent de じゃあ. Sert à prendre congé, seul ou suivi de また, et aussi à enchaîner : « dans ce cas… ».",
        example: ["ほな、また明日。", "Bon, à demain !"],
      },
      en: {
        meaning: "well then, right",
        note: "The counterpart of じゃあ. Used to say goodbye, alone or followed by また, and also to move on: “in that case…”.",
        example: ["ほな、また明日。", "Right, see you tomorrow!"],
      },
    },
    {
      word: "すんまへん",
      chapter: 1,
      reading: "すんまへん",
      exampleReading: "すんまへん、ちょっととおしてや。",
      fr: {
        meaning: "pardon, excusez-moi",
        note: "Version locale de すみません. Elle sonne âgée ou théâtrale : au quotidien, on entend plus souvent すんません.",
        example: ["すんまへん、ちょっと通してや。", "Pardon, laissez-moi passer."],
      },
      en: {
        meaning: "sorry, excuse me",
        note: "The local version of すみません. It sounds old-fashioned or theatrical: in daily life, すんません is more common.",
        example: ["すんまへん、ちょっと通してや。", "Excuse me, let me through."],
      },
    },
    {
      word: "かまへん",
      chapter: 1,
      reading: "かまへん",
      exampleReading: "ちょっとぐらいおくれてもかまへんで。",
      fr: {
        meaning: "pas de souci, ça ne fait rien",
        note: "L'équivalent de かまわない. Répond à des excuses ou donne la permission ; souvent redoublé : かまへん、かまへん.",
        example: ["ちょっとぐらい遅れてもかまへんで。", "Un peu de retard, ce n'est pas grave."],
      },
      en: {
        meaning: "no problem, it's fine",
        note: "The counterpart of かまわない. Used to answer an apology or give permission, often doubled: かまへん、かまへん.",
        example: ["ちょっとぐらい遅れてもかまへんで。", "It's fine if you're a little late."],
      },
    },
    {
      word: "せやな",
      chapter: 1,
      reading: "せやな",
      exampleReading: "せやな、そろそろかえろか。",
      fr: {
        meaning: "c'est vrai, t'as raison",
        note: "L'équivalent de そうだな. Marque l'accord, ou montre simplement qu'on écoute. On dit aussi そやな.",
        example: ["せやな、そろそろ帰ろか。", "T'as raison, on va bientôt rentrer."],
      },
      en: {
        meaning: "yeah, true",
        note: "The counterpart of そうだな. Shows that you agree, or just that you are listening. そやな is also heard.",
        example: ["せやな、そろそろ帰ろか。", "Yeah, let's head home soon."],
      },
    },
    {
      word: "おいでやす",
      chapter: 1,
      reading: "おいでやす",
      exampleReading: "おいでやす。どうぞ、おくへ。",
      fr: {
        meaning: "bienvenue (à Kyoto)",
        note: "Formule d'accueil de Kyoto, dans les auberges et les boutiques traditionnelles. Elle est polie et douce, mais rare dans une conversation ordinaire.",
        example: ["おいでやす。どうぞ、奥へ。", "Bienvenue. Entrez, je vous en prie."],
      },
      en: {
        meaning: "welcome (in Kyoto)",
        note: "A Kyoto welcome, heard at traditional inns and shops. It is polite and gentle, but rare in ordinary conversation.",
        example: ["おいでやす。どうぞ、奥へ。", "Welcome. Please, come on in."],
      },
    },
    {
      word: "ほんま",
      chapter: 2,
      reading: "ほんま",
      exampleReading: "それ、ほんま？しらんかったわ。",
      fr: {
        meaning: "vrai, vraiment",
        note: "L'équivalent de 本当. S'emploie seul pour réagir, ou avec に devant un verbe ou un adjectif : ほんまに.",
        example: ["それ、ほんま？知らんかったわ。", "C'est vrai ? Je ne savais pas."],
      },
      en: {
        meaning: "true, really",
        note: "The counterpart of 本当. Used alone as a reaction, or with に before a verb or an adjective: ほんまに.",
        example: ["それ、ほんま？知らんかったわ。", "Really? I had no idea."],
      },
    },
    {
      word: "あかん",
      chapter: 2,
      reading: "あかん",
      exampleReading: "ここでしゃしんをとったらあかんで。",
      fr: {
        meaning: "non, interdit, ça ne va pas",
        note: "L'équivalent de だめ. Interdit quelque chose après 〜たら ; lâché seul, exprime la panique ou le découragement.",
        example: [
          "ここで写真を撮ったらあかんで。",
          "Tu n'as pas le droit de prendre de photos ici.",
        ],
      },
      en: {
        meaning: "no good, not allowed",
        note: "The counterpart of だめ. After 〜たら it forbids something; said alone, it can express panic or defeat.",
        example: ["ここで写真を撮ったらあかんで。", "You can't take pictures here."],
      },
    },
    {
      word: "ええ",
      chapter: 2,
      reading: "ええ",
      exampleReading: "きょうはええてんきやなあ。",
      fr: {
        meaning: "bon, bien",
        note: "L'équivalent de いい. Le passé reste よかった, comme en japonais standard.",
        example: ["今日はええ天気やなあ。", "Il fait beau, aujourd'hui !"],
      },
      en: {
        meaning: "good, nice",
        note: "The counterpart of いい. The past form is still よかった, as in standard Japanese.",
        example: ["今日はええ天気やなあ。", "Lovely weather today!"],
      },
    },
    {
      word: "ちゃう",
      chapter: 2,
      reading: "ちゃう",
      exampleReading: "ちゃうで、えきはあっちや。",
      fr: {
        meaning: "non, ce n'est pas ça",
        note: "L'équivalent de 違う. Corrige ou contredit ; répété, ちゃうちゃう devient un « mais non » vif. ちゃう？ en fin de phrase veut dire « non ? ».",
        example: ["ちゃうで、駅はあっちや。", "Mais non, la gare est par là."],
      },
      en: {
        meaning: "no, that's wrong",
        note: "The counterpart of 違う. Corrects or contradicts; doubled, ちゃうちゃう is a lively “no, no”. At the end of a sentence, ちゃう？ means “don't you think?”.",
        example: ["ちゃうで、駅はあっちや。", "No, the station's that way."],
      },
    },
    {
      word: "ようけ",
      chapter: 2,
      reading: "ようけ",
      exampleReading: "きょうはひとがようけおるなあ。",
      fr: {
        meaning: "beaucoup, plein",
        note: "L'équivalent de たくさん. S'entend surtout chez les plus âgés ; on dit aussi ぎょうさん.",
        example: ["今日は人がようけおるなあ。", "Il y a un monde fou, aujourd'hui."],
      },
      en: {
        meaning: "a lot, plenty",
        note: "The counterpart of たくさん. Heard mostly from older speakers; ぎょうさん is another option.",
        example: ["今日は人がようけおるなあ。", "There are so many people here today."],
      },
    },
    {
      word: "なんぼ",
      chapter: 2,
      reading: "なんぼ",
      exampleReading: "このたこやき、なんぼ？",
      fr: {
        meaning: "combien",
        note: "L'équivalent de いくら, pour demander un prix. なんぼでも veut dire « autant qu'on veut ».",
        example: ["このたこ焼き、なんぼ？", "C'est combien, ces takoyaki ?"],
      },
      en: {
        meaning: "how much",
        note: "The counterpart of いくら, for asking a price. なんぼでも means “as much as you like”.",
        example: ["このたこ焼き、なんぼ？", "How much are these takoyaki?"],
      },
    },
    {
      word: "いらち",
      chapter: 2,
      reading: "いらち",
      exampleReading: "うちのおとうさん、いらちやねん。",
      fr: {
        meaning: "impatient, toujours pressé",
        note: "Une personne qui ne supporte pas d'attendre et s'agace vite. Se dit d'un proche ou de soi-même, souvent avec humour.",
        example: [
          "うちのお父さん、いらちやねん。",
          "Mon père ne tient pas en place, il est toujours pressé.",
        ],
      },
      en: {
        meaning: "impatient person",
        note: "Someone who hates waiting and gets irritated quickly. Said of people you know or of yourself, often with humor.",
        example: ["うちのお父さん、いらちやねん。", "My dad has no patience at all."],
      },
    },
    {
      word: "ほかす",
      chapter: 2,
      reading: "ほかす",
      exampleReading: "そのゴミ、ほかしといて。",
      fr: {
        meaning: "jeter, mettre à la poubelle",
        note: "L'équivalent de 捨てる. Attention : hors du Kansai, tout le monde ne le comprend pas.",
        example: ["そのゴミ、ほかしといて。", "Jette-moi ça, s'il te plaît."],
      },
      en: {
        meaning: "to throw away",
        note: "The counterpart of 捨てる. Be careful: outside Kansai, not everyone understands it.",
        example: ["そのゴミ、ほかしといて。", "Throw that trash out, will you?"],
      },
    },
    {
      word: "なんでやねん",
      chapter: 3,
      reading: "なんでやねん",
      exampleReading: "なつやのになべって、なんでやねん！",
      fr: {
        meaning: "mais pourquoi ?, n'importe quoi !",
        note: "La réplique classique du manzai, le duo comique japonais, pour relever une absurdité. Entre amis, elle se lance sur le ton de la plaisanterie.",
        example: ["夏やのに鍋って、なんでやねん！", "Une fondue en plein été ? N'importe quoi !"],
      },
      en: {
        meaning: "what?!, why on earth?",
        note: "The classic comeback in manzai, Japanese double-act comedy, used to call out something absurd. Between friends, it is said jokingly.",
        example: [
          "夏やのに鍋って、なんでやねん！",
          "Hot pot in the middle of summer? What on earth?!",
        ],
      },
    },
    {
      word: "〜やで",
      chapter: 3,
      reading: "やで",
      exampleReading: "やくそくはさんじやで。",
      fr: {
        meaning: "c'est…, tu sais",
        note: "や remplace だ, et で joue à peu près le rôle de よ. Sert à informer ou à rappeler quelque chose, sur un ton amical.",
        example: ["約束は三時やで。", "Le rendez-vous est à trois heures, hein."],
      },
      en: {
        meaning: "it's…, you know",
        note: "や replaces だ, and で works much like よ. Used to tell or remind someone of something, in a friendly tone.",
        example: ["約束は三時やで。", "We're meeting at three, remember."],
      },
    },
    {
      word: "〜へん",
      chapter: 3,
      reading: "へん",
      exampleReading: "きょうはどこもいかへん。",
      fr: {
        meaning: "ne… pas",
        note: "La négation des verbes, à la place de 〜ない : 行かへん pour 行かない. La voyelle qui précède peut changer selon l'endroit : on entend aussi 行けへん.",
        example: ["今日はどこも行かへん。", "Aujourd'hui, je ne vais nulle part."],
      },
      en: {
        meaning: "not, don't",
        note: "The negative of verbs, in place of 〜ない: 行かへん for 行かない. The vowel before it can vary from place to place: 行けへん is also heard.",
        example: ["今日はどこも行かへん。", "I'm not going anywhere today."],
      },
    },
    {
      word: "〜やん",
      chapter: 3,
      reading: "やん",
      exampleReading: "そのぼうし、にあってるやん。",
      fr: {
        meaning: "mais oui !, hein !",
        note: "Proche de じゃん ou じゃないか. Souligne une évidence, une surprise ou un compliment, et attend souvent l'accord de l'autre.",
        example: ["その帽子、似合ってるやん。", "Mais il te va bien, ce chapeau !"],
      },
      en: {
        meaning: "isn't it!, see!",
        note: "Close to じゃん or じゃないか. Highlights something obvious, a surprise or a compliment, and often invites the other person to agree.",
        example: ["その帽子、似合ってるやん。", "Hey, that hat looks good on you!"],
      },
    },
    {
      word: "〜ねん",
      chapter: 3,
      reading: "ねん",
      exampleReading: "あした、とうきょうにいくねん。",
      fr: {
        meaning: "en fait, tu vois",
        note: "Proche de 〜んだ : explique sa situation ou donne une information. Après un nom, on dit やねん.",
        example: ["明日、東京に行くねん。", "Demain, je vais à Tokyo, en fait."],
      },
      en: {
        meaning: "you see, the thing is",
        note: "Close to 〜んだ: explains your situation or shares some news. After a noun, it becomes やねん.",
        example: ["明日、東京に行くねん。", "I'm going to Tokyo tomorrow, you see."],
      },
    },
    {
      word: "〜てん",
      chapter: 3,
      reading: "てん",
      exampleReading: "きのう、きょうとにいってん。",
      fr: {
        meaning: "en fait, j'ai…",
        note: "Le passé de 〜ねん, proche de 〜たんだ : 行ってん pour 行ったんだ. Très courant pour commencer à raconter quelque chose.",
        example: ["昨日、京都に行ってん。", "Hier, je suis allé à Kyoto, figure-toi."],
      },
      en: {
        meaning: "so I… (past)",
        note: "The past of 〜ねん, close to 〜たんだ: 行ってん for 行ったんだ. Very common when you start telling a story.",
        example: ["昨日、京都に行ってん。", "So I went to Kyoto yesterday."],
      },
    },
    {
      word: "〜はる",
      chapter: 3,
      reading: "はる",
      exampleReading: "せんせいがきはったで。",
      fr: {
        meaning: "forme de respect léger",
        note: "S'ajoute au verbe pour parler de quelqu'un avec égards, plus simplement qu'avec 〜られる ou いらっしゃる. À Kyoto, on l'emploie très largement, même pour des proches.",
        example: ["先生が来はったで。", "Le professeur est arrivé."],
      },
      en: {
        meaning: "light respect form",
        note: "Added to a verb to speak of someone with respect, more casually than 〜られる or いらっしゃる. In Kyoto it is used very widely, even for people close to you.",
        example: ["先生が来はったで。", "The teacher's here."],
      },
    },
    {
      word: "〜なあかん",
      chapter: 3,
      reading: "なあかん",
      exampleReading: "あしたははよおきなあかん。",
      fr: {
        meaning: "il faut, je dois",
        note: "L'équivalent de 〜なければならない ou 〜なきゃ. On retrouve あかん, « ça ne va pas » : ne pas le faire, ça n'irait pas.",
        example: ["明日は早よ起きなあかん。", "Demain, il faut que je me lève tôt."],
      },
      en: {
        meaning: "have to, must",
        note: "The counterpart of 〜なければならない or 〜なきゃ. It contains あかん, “no good”: not doing it would be no good.",
        example: ["明日は早よ起きなあかん。", "I have to get up early tomorrow."],
      },
    },
    {
      word: "〜やろ",
      chapter: 4,
      reading: "やろ",
      exampleReading: "そんなんむりやろ。",
      fr: {
        meaning: "sans doute, non ?",
        note: "L'équivalent de だろう. Avec une intonation montante, demande confirmation ; descendante, exprime une supposition ou un doute.",
        example: ["そんなん無理やろ。", "C'est impossible, ça, non ?"],
      },
      en: {
        meaning: "probably, right?",
        note: "The counterpart of だろう. With rising intonation it asks for confirmation; falling, it expresses a guess or a doubt.",
        example: ["そんなん無理やろ。", "There's no way that'll work, right?"],
      },
    },
    {
      word: "〜やわ",
      chapter: 4,
      reading: "やわ",
      exampleReading: "このみせのうどん、さいこうやわ。",
      fr: {
        meaning: "c'est vraiment…",
        note: "Donne une impression ou un avis, sur un ton posé. Ici, わ descend et s'emploie autant chez les hommes que chez les femmes.",
        example: ["この店のうどん、最高やわ。", "Les udon d'ici sont vraiment excellents."],
      },
      en: {
        meaning: "it's really…",
        note: "Shares an impression or an opinion, in a relaxed tone. Here わ has a falling intonation and is used by men and women alike.",
        example: ["この店のうどん、最高やわ。", "The udon here is just the best."],
      },
    },
    {
      word: "〜かいな",
      chapter: 4,
      reading: "かいな",
      exampleReading: "ほんまかいな。しんじられへんわ。",
      fr: {
        meaning: "vraiment ?, tu parles !",
        note: "Ajoute à la question une pointe de doute ou d'étonnement. ほんまかいな est la forme la plus connue ; le ton est un peu âgé, ou volontairement comique.",
        example: ["ほんまかいな。信じられへんわ。", "Vraiment ? J'ai du mal à y croire."],
      },
      en: {
        meaning: "really?, you don't say",
        note: "Adds a touch of doubt or surprise to a question. ほんまかいな is the best-known phrase; it sounds a bit old-fashioned, or deliberately funny.",
        example: ["ほんまかいな。信じられへんわ。", "Is that so? I can't believe it."],
      },
    },
    {
      word: "せやけど",
      chapter: 4,
      reading: "せやけど",
      exampleReading: "ほしいなあ。せやけど、たかいわ。",
      fr: {
        meaning: "mais, cela dit",
        note: "L'équivalent de だけど en début de phrase. Introduit une réserve ou une objection sans brusquer. On dit aussi そやけど.",
        example: ["欲しいなあ。せやけど、高いわ。", "J'en ai bien envie. Mais c'est cher."],
      },
      en: {
        meaning: "but, still",
        note: "The counterpart of だけど at the start of a sentence. Introduces a reservation or objection without being harsh. そやけど is also heard.",
        example: ["欲しいなあ。せやけど、高いわ。", "I really want it. It's expensive, though."],
      },
    },
    {
      word: "何してんねん",
      chapter: 4,
      reading: "なにしてんねん",
      exampleReading: "なにしてんねん、はよせなおくれるで！",
      fr: {
        meaning: "mais qu'est-ce que tu fais ?",
        note: "Plus un reproche ou une taquinerie qu'une vraie question. Pour demander sans agressivité, on dit plutôt 何してんの？.",
        example: [
          "何してんねん、早よせな遅れるで！",
          "Mais qu'est-ce que tu fabriques ? Dépêche-toi, on va être en retard !",
        ],
      },
      en: {
        meaning: "what are you doing?!",
        note: "More of a scolding or a tease than a real question. To ask without sounding aggressive, 何してんの？ is a better choice.",
        example: [
          "何してんねん、早よせな遅れるで！",
          "What are you doing?! Hurry up or we'll be late!",
        ],
      },
    },
    {
      word: "もうええわ",
      chapter: 4,
      reading: "もうええわ",
      exampleReading: "もうええわ、じぶんでやる。",
      fr: {
        meaning: "ça suffit, laisse tomber",
        note: "Marque l'agacement et coupe court à la discussion. C'est aussi une réplique typique pour clore un sketch de manzai.",
        example: ["もうええわ、自分でやる。", "Laisse tomber, je vais le faire moi-même."],
      },
      en: {
        meaning: "enough, forget it",
        note: "Shows annoyance and cuts the discussion short. It is also a typical closing line in a manzai routine.",
        example: ["もうええわ、自分でやる。", "Forget it, I'll do it myself."],
      },
    },
    {
      word: "知らんけど",
      chapter: 4,
      reading: "しらんけど",
      exampleReading: "あのみせ、らいげつでしまるらしいで。しらんけど。",
      fr: {
        meaning: "enfin, j'en sais rien",
        note: "Ajouté après une affirmation, pour ne pas en porter la responsabilité. L'effet est souvent drôle, mais peut agacer dans une conversation sérieuse.",
        example: [
          "あの店、来月で閉まるらしいで。知らんけど。",
          "Il paraît que ce magasin ferme le mois prochain. Enfin, j'en sais rien.",
        ],
      },
      en: {
        meaning: "but don't quote me",
        note: "Tacked on after a statement, to avoid taking responsibility for it. Often funny, but it can annoy people in a serious conversation.",
        example: [
          "あの店、来月で閉まるらしいで。知らんけど。",
          "I hear that shop's closing next month. But don't quote me on that.",
        ],
      },
    },
  ],
};
