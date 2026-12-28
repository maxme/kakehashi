import type { Theme } from "./types";

export const theme: Theme = {
  slug: "keigo",
  heading: "敬語",
  title: { fr: "Politesse (keigo)", en: "Polite speech (keigo)" },
  description: {
    fr: "Le même verbe au niveau respectueux, humble ou poli.",
    en: "The same verb at the respectful, humble or polite level.",
  },
  intro: {
    fr: "En japonais, on ne choisit pas seulement ses mots selon ce qu'on dit, mais aussi selon la personne à qui l'on parle : élever l'autre, s'abaisser soi-même, ou simplement parler avec soin.",
    en: "In Japanese, you choose your words not only for what you say but for the person you are saying it to: raising them up, lowering yourself, or simply speaking with care.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Verbes respectueux", en: "Respectful verbs" },
      intro: {
        fr: "Pour parler de ce que fait l'interlocuteur, ou une personne qu'on respecte. Jamais pour soi-même.",
        en: "For what the listener does, or someone you look up to. Never for yourself.",
      },
    },
    {
      id: 2,
      title: { fr: "Verbes humbles", en: "Humble verbs" },
      intro: {
        fr: "Pour parler de ses propres actions, ou de celles des siens, en s'effaçant devant l'autre.",
        en: "For your own actions, or those of your own circle, stepping back to honor the other person.",
      },
    },
    {
      id: 3,
      title: { fr: "Expressions polies", en: "Polite expressions" },
      intro: {
        fr: "Les formules toutes faites du bureau, du téléphone et des magasins.",
        en: "The set phrases of offices, phone calls and shops.",
      },
    },
    {
      id: 4,
      title: { fr: "Mots polis", en: "Polite words" },
      intro: {
        fr: "Un お ou un ご devant un nom suffit à l'adoucir. En général, お va aux mots d'origine japonaise et ご aux mots d'origine chinoise, avec des exceptions.",
        en: "An お or a ご in front of a noun is enough to soften it. As a rule, お goes with native Japanese words and ご with words of Chinese origin, with some exceptions.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "いらっしゃる",
      reading: "いらっしゃる",
      exampleReading: "しゃちょうはかいぎしつにいらっしゃいます。",
      chapter: 1,
      fr: {
        meaning: "être là, aller, venir",
        note: "Respectueux, pour un supérieur ou un client. Remplace trois verbes neutres : いる (être là), 行く (aller) et 来る (venir).",
        example: ["社長は会議室にいらっしゃいます。", "Le président est dans la salle de réunion."],
      },
      en: {
        meaning: "to be, to go, to come",
        note: "Respectful, for a superior or a customer. It replaces three neutral verbs: いる (to be), 行く (to go) and 来る (to come).",
        example: ["社長は会議室にいらっしゃいます。", "The president is in the meeting room."],
      },
    },
    {
      word: "おっしゃる",
      reading: "おっしゃる",
      exampleReading: "せんせいは「またらいしゅう」とおっしゃいました。",
      chapter: 1,
      fr: {
        meaning: "dire",
        note: "Respectueux, pour les paroles d'un professeur, d'un supérieur ou d'un client. Verbe neutre : 言う (dire).",
        example: [
          "先生は「また来週」とおっしゃいました。",
          "Le professeur a dit : « À la semaine prochaine. »",
        ],
      },
      en: {
        meaning: "to say",
        note: "Respectful, for the words of a teacher, a superior or a customer. Neutral verb: 言う (to say).",
        example: [
          "先生は「また来週」とおっしゃいました。",
          "The teacher said, “See you next week.”",
        ],
      },
    },
    {
      word: "なさる",
      reading: "なさる",
      exampleReading: "しゅうまつはなにをなさいますか。",
      chapter: 1,
      fr: {
        meaning: "faire",
        note: "Respectueux, pour ce que fait l'interlocuteur ou une personne qu'on respecte. Verbe neutre : する (faire).",
        example: ["週末は何をなさいますか。", "Que faites-vous ce week-end ?"],
      },
      en: {
        meaning: "to do",
        note: "Respectful, for what the listener or someone you look up to does. Neutral verb: する (to do).",
        example: ["週末は何をなさいますか。", "What are you doing this weekend?"],
      },
    },
    {
      word: "ご覧になる",
      reading: "ごらんになる",
      exampleReading: "もうこのえいがをごらんになりましたか。",
      chapter: 1,
      fr: {
        meaning: "voir, regarder",
        note: "Respectueux, pour ce que regarde un client ou un supérieur. Verbe neutre : 見る (voir, regarder).",
        example: ["もうこの映画をご覧になりましたか。", "Avez-vous déjà vu ce film ?"],
      },
      en: {
        meaning: "to see, to look at",
        note: "Respectful, for what a customer or a superior looks at. Neutral verb: 見る (to see, to look at).",
        example: ["もうこの映画をご覧になりましたか。", "Have you already seen this film?"],
      },
    },
    {
      word: "召し上がる",
      reading: "めしあがる",
      exampleReading: "どうぞ、あたたかいうちにめしあがってください。",
      chapter: 1,
      fr: {
        meaning: "manger, boire",
        note: "Respectueux, pour un invité ou un client. Verbes neutres : 食べる (manger) et 飲む (boire).",
        example: [
          "どうぞ、温かいうちに召し上がってください。",
          "Je vous en prie, mangez pendant que c'est chaud.",
        ],
      },
      en: {
        meaning: "to eat, to drink",
        note: "Respectful, for a guest or a customer. Neutral verbs: 食べる (to eat) and 飲む (to drink).",
        example: [
          "どうぞ、温かいうちに召し上がってください。",
          "Please, have some while it's hot.",
        ],
      },
    },
    {
      word: "お休みになる",
      reading: "おやすみになる",
      exampleReading: "さくやはよくおやすみになれましたか。",
      chapter: 1,
      fr: {
        meaning: "dormir, se coucher",
        note: "Respectueux, par exemple pour un invité ou le client d'un hôtel. Verbe neutre : 寝る (dormir, se coucher).",
        example: ["昨夜はよくお休みになれましたか。", "Avez-vous bien dormi cette nuit ?"],
      },
      en: {
        meaning: "to sleep, to go to bed",
        note: "Respectful, for instance for a guest or a hotel customer. Neutral verb: 寝る (to sleep, to go to bed).",
        example: ["昨夜はよくお休みになれましたか。", "Did you sleep well last night?"],
      },
    },
    {
      word: "お越しになる",
      reading: "おこしになる",
      exampleReading: "なんじごろおこしになりますか。",
      chapter: 1,
      fr: {
        meaning: "venir",
        note: "Respectueux, pour un visiteur ou un client. Verbe neutre : 来る (venir).",
        example: ["何時ごろお越しになりますか。", "Vers quelle heure viendrez-vous ?"],
      },
      en: {
        meaning: "to come",
        note: "Respectful, for a visitor or a customer. Neutral verb: 来る (to come).",
        example: ["何時ごろお越しになりますか。", "Around what time will you be coming?"],
      },
    },
    {
      word: "くださる",
      reading: "くださる",
      exampleReading: "せんせいがすいせんじょうをかいてくださいました。",
      chapter: 1,
      fr: {
        meaning: "donner (à moi)",
        note: "Respectueux, quand une personne qu'on respecte nous donne quelque chose. Après une forme en て, elle nous rend service. Verbe neutre : くれる (me donner).",
        example: [
          "先生が推薦状を書いてくださいました。",
          "Mon professeur a eu la gentillesse de m'écrire une lettre de recommandation.",
        ],
      },
      en: {
        meaning: "to give (to me)",
        note: "Respectful, when someone you look up to gives you something. After a て form, they do you a favor. Neutral verb: くれる (to give me).",
        example: [
          "先生が推薦状を書いてくださいました。",
          "My teacher kindly wrote me a letter of recommendation.",
        ],
      },
    },
    {
      word: "申す",
      reading: "もうす",
      exampleReading: "はじめまして。たなかともうします。",
      chapter: 2,
      fr: {
        meaning: "dire, s'appeler",
        note: "Humble, surtout pour se présenter à quelqu'un qu'on ne connaît pas. Verbe neutre : 言う (dire). Certaines grammaires le classent à part, comme 丁重語 (déférent envers l'interlocuteur).",
        example: ["はじめまして。田中と申します。", "Enchanté, je m'appelle Tanaka."],
      },
      en: {
        meaning: "to say, to be called",
        note: "Humble, used above all to introduce yourself to someone new. Neutral verb: 言う (to say). Some grammars class it separately, as 丁重語 (courteous toward the listener).",
        example: ["はじめまして。田中と申します。", "Nice to meet you. My name is Tanaka."],
      },
    },
    {
      word: "いたす",
      reading: "いたす",
      exampleReading: "のちほど、こちらからごれんらくいたします。",
      chapter: 2,
      fr: {
        meaning: "faire",
        note: "Humble, pour ses propres actions face à un client ou un supérieur. Verbe neutre : する (faire). Certaines grammaires le classent à part, comme 丁重語 (déférent envers l'interlocuteur).",
        example: [
          "後ほど、こちらからご連絡いたします。",
          "Nous vous recontacterons un peu plus tard.",
        ],
      },
      en: {
        meaning: "to do",
        note: "Humble, for your own actions when speaking to a customer or a superior. Neutral verb: する (to do). Some grammars class it separately, as 丁重語 (courteous toward the listener).",
        example: ["後ほど、こちらからご連絡いたします。", "We will contact you a little later."],
      },
    },
    {
      word: "拝見する",
      reading: "はいけんする",
      exampleReading: "おてがみをはいけんしました。",
      chapter: 2,
      fr: {
        meaning: "voir, lire",
        note: "Humble, quand on regarde ou lit quelque chose qui vient de l'autre : sa lettre, son document. Verbe neutre : 見る (voir, regarder).",
        example: ["お手紙を拝見しました。", "J'ai bien lu votre lettre."],
      },
      en: {
        meaning: "to see, to read",
        note: "Humble, when you look at or read something that belongs to the other person, such as their letter or document. Neutral verb: 見る (to see, to look at).",
        example: ["お手紙を拝見しました。", "I have read your letter."],
      },
    },
    {
      word: "いただく",
      reading: "いただく",
      exampleReading: "せんせいにじしょをいただきました。",
      chapter: 2,
      fr: {
        meaning: "recevoir, manger, boire",
        note: "Humble, quand on reçoit quelque chose d'une personne qu'on respecte. Verbes neutres : もらう (recevoir), 食べる (manger) et 飲む (boire).",
        example: ["先生に辞書をいただきました。", "Mon professeur m'a offert un dictionnaire."],
      },
      en: {
        meaning: "to receive, to eat, to drink",
        note: "Humble, when you receive something from someone you look up to. Neutral verbs: もらう (to receive), 食べる (to eat) and 飲む (to drink).",
        example: ["先生に辞書をいただきました。", "My teacher gave me a dictionary."],
      },
    },
    {
      word: "伺う",
      reading: "うかがう",
      exampleReading: "らいしゅう、かいしゃにうかがってもよろしいでしょうか。",
      chapter: 2,
      fr: {
        meaning: "rendre visite, demander, entendre",
        note: "Humble, quand on va chez l'autre, qu'on l'interroge ou qu'on l'écoute. Verbes neutres : 訪ねる (rendre visite) et 聞く (demander, entendre).",
        example: [
          "来週、会社に伺ってもよろしいでしょうか。",
          "Pourrais-je passer à votre bureau la semaine prochaine ?",
        ],
      },
      en: {
        meaning: "to visit, to ask, to hear",
        note: "Humble, when you go to the other person's place, ask them something or listen to them. Neutral verbs: 訪ねる (to visit) and 聞く (to ask, to hear).",
        example: [
          "来週、会社に伺ってもよろしいでしょうか。",
          "Would it be all right if I came by your office next week?",
        ],
      },
    },
    {
      word: "差し上げる",
      reading: "さしあげる",
      exampleReading: "うけつけでパンフレットをさしあげます。",
      chapter: 2,
      fr: {
        meaning: "donner, offrir",
        note: "Humble, quand on donne quelque chose à un client ou à une personne qu'on respecte. Verbe neutre : あげる (donner).",
        example: [
          "受付でパンフレットを差し上げます。",
          "Une brochure vous sera remise à l'accueil.",
        ],
      },
      en: {
        meaning: "to give, to offer",
        note: "Humble, when you give something to a customer or to someone you look up to. Neutral verb: あげる (to give).",
        example: [
          "受付でパンフレットを差し上げます。",
          "We will give you a brochure at the reception desk.",
        ],
      },
    },
    {
      word: "参る",
      reading: "まいる",
      exampleReading: "まもなくでんしゃがまいります。",
      chapter: 2,
      fr: {
        meaning: "aller, venir",
        note: "Humble, pour ses propres déplacements face à quelqu'un qu'on respecte. On l'entend aussi dans les annonces de gare, par politesse envers les voyageurs : selon les grammaires, cet emploi est classé comme poli (丁寧語) ou déférent (丁重語). Verbes neutres : 行く (aller) et 来る (venir).",
        example: ["まもなく電車が参ります。", "Le train va entrer en gare."],
      },
      en: {
        meaning: "to go, to come",
        note: "Humble, for your own movements when speaking to someone you look up to. Station announcements also use it, out of courtesy to passengers; depending on the grammar, this use is classed as polite (丁寧語) or courteous (丁重語). Neutral verbs: 行く (to go) and 来る (to come).",
        example: ["まもなく電車が参ります。", "The train will be arriving shortly."],
      },
    },
    {
      word: "おる",
      reading: "おる",
      exampleReading: "ごごはじむしょにおります。",
      chapter: 2,
      fr: {
        meaning: "être là",
        note: "Humble, pour soi ou pour les siens, le plus souvent sous la forme おります. Verbe neutre : いる (être là). Certaines grammaires le classent à part, comme 丁重語 (déférent envers l'interlocuteur).",
        example: ["午後は事務所におります。", "Cet après-midi, je serai au bureau."],
      },
      en: {
        meaning: "to be (somewhere)",
        note: "Humble, for yourself or your own circle, mostly in the form おります. Neutral verb: いる (to be). Some grammars class it separately, as 丁重語 (courteous toward the listener).",
        example: ["午後は事務所におります。", "I will be in the office this afternoon."],
      },
    },
    {
      word: "お世話になっております",
      reading: "おせわになっております",
      exampleReading: "いつもおせわになっております。やまだしょうじのさとうです。",
      chapter: 3,
      fr: {
        meaning: "merci de votre confiance",
        note: "Humble. Ouvre un appel ou un courriel avec un client ou un partenaire ; l'équivalent neutre est 世話になっている (bénéficier de l'aide de quelqu'un).",
        example: [
          "いつもお世話になっております。山田商事の佐藤です。",
          "Bonjour, Sato, de Yamada Shoji. Merci de votre confiance.",
        ],
      },
      en: {
        meaning: "thank you for your continued support",
        note: "Humble. Opens a call or an email to a client or business partner; the neutral equivalent is 世話になっている (to be in someone's care).",
        example: [
          "いつもお世話になっております。山田商事の佐藤です。",
          "Hello, this is Sato from Yamada Shoji. Thank you for your continued support.",
        ],
      },
    },
    {
      word: "恐れ入ります",
      reading: "おそれいります",
      exampleReading: "おそれいりますが、もういちどおねがいできますか。",
      chapter: 3,
      fr: {
        meaning: "excusez-moi, merci beaucoup",
        note: "Formule polie, face à un supérieur ou un client, pour introduire une demande, remercier ou s'excuser. Plus soutenu que すみません.",
        example: [
          "恐れ入りますが、もう一度お願いできますか。",
          "Excusez-moi, pourriez-vous répéter, s'il vous plaît ?",
        ],
      },
      en: {
        meaning: "excuse me, thank you very much",
        note: "A polite set phrase, said to a superior or a customer to lead into a request, give thanks or apologize. More formal than すみません.",
        example: [
          "恐れ入りますが、もう一度お願いできますか。",
          "I'm sorry to trouble you, but could you say that again?",
        ],
      },
    },
    {
      word: "よろしければ",
      reading: "よろしければ",
      exampleReading: "よろしければ、こちらのせきへどうぞ。",
      chapter: 3,
      fr: {
        meaning: "si vous le voulez bien",
        note: "Poli, pour proposer quelque chose sans insister, à un client ou à quelqu'un qu'on connaît peu. Forme neutre : よければ (si ça te va).",
        example: [
          "よろしければ、こちらの席へどうぞ。",
          "Si vous le souhaitez, installez-vous ici.",
        ],
      },
      en: {
        meaning: "if you like",
        note: "Polite, to offer something without pushing, to a customer or someone you don't know well. Neutral form: よければ (if it's okay).",
        example: ["よろしければ、こちらの席へどうぞ。", "Please take this seat, if you like."],
      },
    },
    {
      word: "失礼ですが",
      reading: "しつれいですが",
      exampleReading: "しつれいですが、おなまえをうかがってもよろしいですか。",
      chapter: 3,
      fr: {
        meaning: "excusez mon indiscrétion",
        note: "Poli, avant une question personnelle posée à un inconnu ou à un client. Vient de 失礼 (impolitesse).",
        example: [
          "失礼ですが、お名前を伺ってもよろしいですか。",
          "Excusez-moi, puis-je vous demander votre nom ?",
        ],
      },
      en: {
        meaning: "pardon me for asking",
        note: "Polite, before a personal question to a stranger or a customer. From 失礼 (rudeness).",
        example: [
          "失礼ですが、お名前を伺ってもよろしいですか。",
          "Excuse me, may I ask your name?",
        ],
      },
    },
    {
      word: "〜でございます",
      reading: "でございます",
      exampleReading: "こちらがおへやのかぎでございます。",
      chapter: 3,
      fr: {
        meaning: "c'est, voici",
        note: "Très poli, employé par le personnel d'un hôtel, d'un magasin ou d'un standard. Équivalents plus simples : です (poli) et だ (neutre).",
        example: ["こちらがお部屋の鍵でございます。", "Voici la clé de votre chambre."],
      },
      en: {
        meaning: "is, are",
        note: "Very polite, used by hotel staff, shop staff or receptionists. Simpler equivalents: です (polite) and だ (neutral).",
        example: ["こちらがお部屋の鍵でございます。", "Here is the key to your room."],
      },
    },
    {
      word: "かしこまりました",
      reading: "かしこまりました",
      exampleReading: "かしこまりました。すぐにおもちします。",
      chapter: 3,
      fr: {
        meaning: "bien, c'est entendu",
        note: "Humble, pour accepter la demande d'un client ou d'un supérieur. Équivalent neutre : 分かった (d'accord).",
        example: [
          "かしこまりました。すぐにお持ちします。",
          "Bien sûr, je vous l'apporte tout de suite.",
        ],
      },
      en: {
        meaning: "certainly, very well",
        note: "Humble, to accept a request from a customer or a superior. Neutral equivalent: 分かった (got it).",
        example: ["かしこまりました。すぐにお持ちします。", "Certainly. I'll bring it right away."],
      },
    },
    {
      word: "お待たせいたしました",
      reading: "おまたせいたしました",
      exampleReading: "おまたせいたしました。ごちゅうもんのコーヒーです。",
      chapter: 3,
      fr: {
        meaning: "merci d'avoir patienté",
        note: "Humble, dit à un client qu'on a fait attendre, même peu de temps. Verbe neutre : 待たせる (faire attendre).",
        example: [
          "お待たせいたしました。ご注文のコーヒーです。",
          "Merci d'avoir patienté. Voici votre café.",
        ],
      },
      en: {
        meaning: "thank you for waiting",
        note: "Humble, said to a customer you have kept waiting, even briefly. Neutral verb: 待たせる (to keep someone waiting).",
        example: [
          "お待たせいたしました。ご注文のコーヒーです。",
          "Thank you for waiting. Here is your coffee.",
        ],
      },
    },
    {
      word: "お手洗い",
      reading: "おてあらい",
      exampleReading: "すみません、おてあらいはどちらですか。",
      chapter: 4,
      fr: {
        meaning: "les toilettes",
        note: "Poli, convient partout, au restaurant comme au bureau. Mot courant : トイレ. Littéralement « lave-mains ».",
        example: ["すみません、お手洗いはどちらですか。", "Excusez-moi, où sont les toilettes ?"],
      },
      en: {
        meaning: "restroom",
        note: "Polite and right anywhere, from a restaurant to the office. Everyday word: トイレ. Literally “hand washing”.",
        example: ["すみません、お手洗いはどちらですか。", "Excuse me, where is the restroom?"],
      },
    },
    {
      word: "お名前",
      reading: "おなまえ",
      exampleReading: "こちらにおなまえをおかきください。",
      chapter: 4,
      fr: {
        meaning: "votre nom",
        note: "Respectueux, pour le nom de l'autre. Pour le sien, on dit simplement 名前.",
        example: ["こちらにお名前をお書きください。", "Veuillez écrire votre nom ici."],
      },
      en: {
        meaning: "your name",
        note: "Respectful, for the other person's name. For your own, just say 名前.",
        example: ["こちらにお名前をお書きください。", "Please write your name here."],
      },
    },
    {
      word: "ご飯",
      reading: "ごはん",
      exampleReading: "いっしょにごはんをたべませんか。",
      chapter: 4,
      fr: {
        meaning: "riz cuit, repas",
        note: "Poli, mais devenu le mot de tous les jours, avec tout le monde et même pour son propre repas. Sans ご, 飯 se lit めし et sonne rude.",
        example: ["一緒にご飯を食べませんか。", "Ça vous dirait de manger ensemble ?"],
      },
      en: {
        meaning: "cooked rice, meal",
        note: "Polite in form, but now the everyday word, used with anyone and even for your own meal. Without ご, 飯 is read めし and sounds rough.",
        example: ["一緒にご飯を食べませんか。", "Would you like to have a meal together?"],
      },
    },
    {
      word: "お茶",
      reading: "おちゃ",
      exampleReading: "おちゃをいっぱいいかがですか。",
      chapter: 4,
      fr: {
        meaning: "thé",
        note: "Poli, mais employé par tous et avec tout le monde, y compris pour son propre thé. Le mot sans préfixe est 茶.",
        example: ["お茶を一杯いかがですか。", "Voulez-vous une tasse de thé ?"],
      },
      en: {
        meaning: "tea",
        note: "Polite in form, but everyone uses it with anyone, even for their own tea. The word without the prefix is 茶.",
        example: ["お茶を一杯いかがですか。", "Would you like a cup of tea?"],
      },
    },
    {
      word: "ご住所",
      reading: "ごじゅうしょ",
      exampleReading: "ごじゅうしょはおかわりありませんか。",
      chapter: 4,
      fr: {
        meaning: "votre adresse",
        note: "Respectueux, pour l'adresse d'un client ou de l'interlocuteur. Pour la sienne, on dit 住所.",
        example: ["ご住所はお変わりありませんか。", "Votre adresse est-elle toujours la même ?"],
      },
      en: {
        meaning: "your address",
        note: "Respectful, for the address of a customer or the listener. For your own, say 住所.",
        example: ["ご住所はお変わりありませんか。", "Is your address still the same?"],
      },
    },
    {
      word: "お電話",
      reading: "おでんわ",
      exampleReading: "ほんじつはおでんわありがとうございます。",
      chapter: 4,
      fr: {
        meaning: "appel, téléphone",
        note: "Poli, pour un appel reçu d'un client ou passé à un client. Mot neutre : 電話, précédé de お malgré sa lecture sino-japonaise.",
        example: ["本日はお電話ありがとうございます。", "Merci de votre appel."],
      },
      en: {
        meaning: "phone call, phone",
        note: "Polite, for a call from or to a customer. Neutral word: 電話, which takes お despite its Chinese-derived reading.",
        example: ["本日はお電話ありがとうございます。", "Thank you for calling today."],
      },
    },
    {
      word: "ご家族",
      reading: "ごかぞく",
      exampleReading: "ごかぞくのみなさんはおげんきですか。",
      chapter: 4,
      fr: {
        meaning: "votre famille",
        note: "Respectueux, pour la famille de l'autre. Pour la sienne, on dit 家族.",
        example: ["ご家族の皆さんはお元気ですか。", "Toute votre famille va bien ?"],
      },
      en: {
        meaning: "your family",
        note: "Respectful, for the other person's family. For your own, say 家族.",
        example: ["ご家族の皆さんはお元気ですか。", "Is your family doing well?"],
      },
    },
  ],
};
