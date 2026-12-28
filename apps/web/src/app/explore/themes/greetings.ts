import type { Theme } from "./types";

export const theme: Theme = {
  slug: "greetings",
  heading: "挨拶",
  title: { fr: "Dire bonjour", en: "Greetings" },
  description: {
    fr: "Saluer, remercier, s'excuser, prendre congé.",
    en: "Greet, thank, apologize, say goodbye.",
  },
  intro: {
    fr: "Du premier bonjour au dernier bonne nuit, voici les petites formules qui accompagnent une journée au Japon.",
    en: "From the first good morning to the last good night, here are the little phrases that carry a day in Japan.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Rencontrer", en: "Meeting people" },
      intro: {
        fr: "Saluer selon l'heure, se présenter, retrouver quelqu'un.",
        en: "Greeting by time of day, introducing yourself, seeing someone again.",
      },
    },
    {
      id: 2,
      title: { fr: "Remercier", en: "Saying thanks" },
      intro: {
        fr: "Du merci lancé en passant à la gratitude de fin de séjour.",
        en: "From a passing thanks to the gratitude that closes a long stay.",
      },
    },
    {
      id: 3,
      title: { fr: "S'excuser", en: "Apologizing" },
      intro: {
        fr: "Demander pardon, déranger le moins possible, rassurer l'autre.",
        en: "Asking forgiveness, intruding gently, putting the other person at ease.",
      },
    },
    {
      id: 4,
      title: { fr: "Prendre congé", en: "Saying goodbye" },
      intro: {
        fr: "Quitter des amis, des collègues ou la maison, chacun avec sa formule.",
        en: "Leaving friends, colleagues or home, each with its own phrase.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "おはようございます",
      reading: "おはようございます",
      exampleReading: "せんせい、おはようございます。",
      chapter: 1,
      fr: {
        meaning: "bonjour (le matin)",
        note: "Forme polie du matin. Entre amis ou en famille, おはよう suffit.",
        example: ["先生、おはようございます。", "Bonjour, professeur."],
      },
      en: {
        meaning: "good morning",
        note: "The polite morning greeting. With friends or family, おはよう is enough.",
        example: ["先生、おはようございます。", "Good morning, Professor."],
      },
    },
    {
      word: "こんにちは",
      reading: "こんにちは",
      exampleReading: "こんにちは。いいてんきですね。",
      chapter: 1,
      fr: {
        meaning: "bonjour (en journée)",
        note: "Se dit dans la journée. Le は final se prononce « wa ». On ne l'emploie guère avec sa propre famille.",
        example: ["こんにちは。いい天気ですね。", "Bonjour. Il fait beau, n'est-ce pas ?"],
      },
      en: {
        meaning: "hello, good afternoon",
        note: "Used during the day. The final は is pronounced “wa”. People rarely say it to their own family.",
        example: ["こんにちは。いい天気ですね。", "Hello. Lovely weather, isn't it?"],
      },
    },
    {
      word: "こんばんは",
      reading: "こんばんは",
      exampleReading: "こんばんは。きょうはさむいですね。",
      chapter: 1,
      fr: {
        meaning: "bonsoir",
        note: "Pour saluer quelqu'un le soir, en arrivant. Comme dans こんにちは, le は final se prononce « wa ».",
        example: ["こんばんは。今日は寒いですね。", "Bonsoir. Il fait froid aujourd'hui."],
      },
      en: {
        meaning: "good evening",
        note: "Greets someone you meet in the evening. As in こんにちは, the final は is pronounced “wa”.",
        example: ["こんばんは。今日は寒いですね。", "Good evening. It's cold today, isn't it?"],
      },
    },
    {
      word: "はじめまして",
      reading: "はじめまして",
      exampleReading: "はじめまして、たなかです。",
      chapter: 1,
      fr: {
        meaning: "enchanté (première rencontre)",
        note: "Se dit uniquement à la première rencontre, juste avant de donner son nom.",
        example: ["はじめまして、田中です。", "Enchanté, je m'appelle Tanaka."],
      },
      en: {
        meaning: "nice to meet you",
        note: "Only for a first meeting, just before giving your name.",
        example: ["はじめまして、田中です。", "Nice to meet you, I'm Tanaka."],
      },
    },
    {
      word: "よろしくお願いします",
      reading: "よろしくおねがいします",
      exampleReading: "きょうからよろしくおねがいします。",
      chapter: 1,
      fr: {
        meaning: "je compte sur vous",
        note: "Conclut une présentation ou accompagne une demande. Le français n'a pas d'équivalent unique : la traduction change selon la situation.",
        example: ["今日からよろしくお願いします。", "Je commence aujourd'hui, je compte sur vous."],
      },
      en: {
        meaning: "I look forward to working with you",
        note: "Closes an introduction or goes with a request. English has no single equivalent, so the translation depends on the situation.",
        example: [
          "今日からよろしくお願いします。",
          "I'm starting today. I look forward to working with you.",
        ],
      },
    },
    {
      word: "元気",
      reading: "げんき？",
      exampleReading: "ひさしぶり！げんき？",
      chapter: 1,
      fr: {
        meaning: "ça va ?",
        note: "Entre amis. La forme polie est お元気ですか. On le demande surtout à quelqu'un qu'on n'a pas vu depuis un moment.",
        example: ["久しぶり！元気？", "Ça fait longtemps ! Ça va ?"],
      },
      en: {
        meaning: "how are you?",
        note: "Used between friends. The polite form is お元気ですか. It is mostly asked of someone you haven't seen for a while.",
        example: ["久しぶり！元気？", "Long time no see! How are you?"],
      },
    },
    {
      word: "お久しぶりです",
      reading: "おひさしぶりです",
      exampleReading: "おひさしぶりです。おげんきでしたか。",
      chapter: 1,
      fr: {
        meaning: "cela fait longtemps",
        note: "Forme polie, pour retrouver quelqu'un après une longue absence. Entre amis, on dit 久しぶり.",
        example: ["お久しぶりです。お元気でしたか。", "Cela fait longtemps. Vous allez bien ?"],
      },
      en: {
        meaning: "it's been a while",
        note: "The polite form, for seeing someone again after a long time. Friends say 久しぶり.",
        example: ["お久しぶりです。お元気でしたか。", "It's been a while. Have you been well?"],
      },
    },
    {
      word: "いらっしゃいませ",
      reading: "いらっしゃいませ",
      exampleReading: "いらっしゃいませ。なんめいさまですか。",
      chapter: 1,
      fr: {
        meaning: "bienvenue (dans un commerce)",
        note: "Formule du personnel des magasins et des restaurants. Le client n'a pas besoin d'y répondre.",
        example: ["いらっしゃいませ。何名様ですか。", "Bienvenue. Vous êtes combien ?"],
      },
      en: {
        meaning: "welcome (in a shop)",
        note: "Said by staff in shops and restaurants. Customers don't need to answer.",
        example: ["いらっしゃいませ。何名様ですか。", "Welcome. How many people?"],
      },
    },
    {
      word: "ありがとう",
      reading: "ありがとう",
      exampleReading: "てつだってくれて、ありがとう。",
      chapter: 2,
      fr: {
        meaning: "merci",
        note: "Forme simple, pour les proches. Après un verbe en て et くれて, elle précise de quoi on remercie.",
        example: ["手伝ってくれて、ありがとう。", "Merci de m'avoir aidé."],
      },
      en: {
        meaning: "thank you, thanks",
        note: "The plain form, for people you are close to. A verb in て plus くれて says what you are thankful for.",
        example: ["手伝ってくれて、ありがとう。", "Thanks for helping me."],
      },
    },
    {
      word: "ありがとうございます",
      reading: "ありがとうございます",
      exampleReading: "プレゼント、ありがとうございます。",
      chapter: 2,
      fr: {
        meaning: "merci (poli)",
        note: "Le merci poli, sûr dans presque toutes les situations. Pour insister, on ajoute どうも ou 本当に devant.",
        example: ["プレゼント、ありがとうございます。", "Merci pour le cadeau."],
      },
      en: {
        meaning: "thank you (polite)",
        note: "The polite thank-you, safe in almost any situation. Add どうも or 本当に in front for emphasis.",
        example: ["プレゼント、ありがとうございます。", "Thank you for the present."],
      },
    },
    {
      word: "どうも",
      reading: "どうも",
      exampleReading: "あ、どうも。",
      chapter: 2,
      fr: {
        meaning: "merci ; salut",
        note: "Bref et passe-partout : un petit merci, ou un salut rapide. Un peu léger pour remercier d'un vrai service.",
        example: ["あ、どうも。", "Ah, merci."],
      },
      en: {
        meaning: "thanks; hi",
        note: "Short and versatile: a quick thanks or a quick hello. A little light for thanking someone for a real favor.",
        example: ["あ、どうも。", "Oh, thanks."],
      },
    },
    {
      word: "助かりました",
      reading: "たすかりました",
      exampleReading: "おかげでたすかりました。",
      chapter: 2,
      fr: {
        meaning: "vous m'avez bien aidé",
        note: "Remercie en disant que l'aide a vraiment servi. Entre amis : 助かった ou 助かる.",
        example: ["おかげで助かりました。", "Grâce à vous, je m'en suis sorti."],
      },
      en: {
        meaning: "that was a big help",
        note: "Thanks someone by saying their help made a difference. Between friends: 助かった or 助かる.",
        example: ["おかげで助かりました。", "Thanks to you, I managed. That was a big help."],
      },
    },
    {
      word: "お世話になりました",
      reading: "おせわになりました",
      exampleReading: "さんねんかん、おせわになりました。",
      chapter: 2,
      fr: {
        meaning: "merci pour tout",
        note: "Se dit à la fin d'une période : départ d'une entreprise, fin d'un séjour. On remercie pour toute l'attention reçue.",
        example: ["三年間、お世話になりました。", "Merci pour tout pendant ces trois années."],
      },
      en: {
        meaning: "thank you for everything",
        note: "Said when a period ends, such as leaving a job or finishing a stay. It covers all the care you have received.",
        example: [
          "三年間、お世話になりました。",
          "Thank you for everything these past three years.",
        ],
      },
    },
    {
      word: "おかげさまで",
      reading: "おかげさまで",
      exampleReading: "おかげさまで、げんきです。",
      chapter: 2,
      fr: {
        meaning: "grâce à vous",
        note: "Réponse polie quand on prend de vos nouvelles ou qu'on vous félicite. S'emploie même si l'autre n'y est pour rien.",
        example: ["おかげさまで、元気です。", "Je vais bien, merci."],
      },
      en: {
        meaning: "thanks to you",
        note: "A polite reply when someone asks after you or congratulates you. It works even if they had nothing to do with it.",
        example: ["おかげさまで、元気です。", "I'm doing well, thank you."],
      },
    },
    {
      word: "ごちそうさまでした",
      reading: "ごちそうさまでした",
      exampleReading: "ごちそうさまでした。とてもおいしかったです。",
      chapter: 2,
      fr: {
        meaning: "merci pour le repas",
        note: "Se dit à la fin du repas, à la maison comme au restaurant, et aussi à la personne qui vous a invité.",
        example: [
          "ごちそうさまでした。とてもおいしかったです。",
          "Merci pour le repas. C'était très bon.",
        ],
      },
      en: {
        meaning: "thank you for the meal",
        note: "Said at the end of a meal, at home or in a restaurant, and also to the person who treated you.",
        example: [
          "ごちそうさまでした。とてもおいしかったです。",
          "Thank you for the meal. It was delicious.",
        ],
      },
    },
    {
      word: "どういたしまして",
      reading: "どういたしまして",
      exampleReading: "「ありがとうございます。」「どういたしまして。」",
      chapter: 2,
      fr: {
        meaning: "de rien, je vous en prie",
        note: "La réponse des manuels à un merci. Dans la conversation, on répond souvent plus simplement いえいえ.",
        example: [
          "「ありがとうございます。」「どういたしまして。」",
          "« Merci beaucoup. — Je vous en prie. »",
        ],
      },
      en: {
        meaning: "you're welcome",
        note: "The textbook reply to a thank-you. In conversation, people often simply say いえいえ.",
        example: [
          "「ありがとうございます。」「どういたしまして。」",
          "“Thank you very much.” “You're welcome.”",
        ],
      },
    },
    {
      word: "すみません",
      reading: "すみません",
      exampleReading: "すみません、えきはどこですか。",
      chapter: 3,
      fr: {
        meaning: "pardon, excusez-moi",
        note: "Sert à s'excuser, à aborder quelqu'un ou à appeler un serveur. Il peut aussi remercier d'un dérangement.",
        example: ["すみません、駅はどこですか。", "Excusez-moi, où est la gare ?"],
      },
      en: {
        meaning: "excuse me, sorry",
        note: "Used to apologize, to approach someone or to call a waiter. It can also thank someone for their trouble.",
        example: ["すみません、駅はどこですか。", "Excuse me, where is the station?"],
      },
    },
    {
      word: "ごめんなさい",
      reading: "ごめんなさい",
      exampleReading: "おくれてごめんなさい。",
      chapter: 3,
      fr: {
        meaning: "pardon, je suis désolé",
        note: "Une excuse sincère, plutôt personnelle. Au travail, on préfère すみません ou 申し訳ありません.",
        example: ["遅れてごめんなさい。", "Pardon pour le retard."],
      },
      en: {
        meaning: "I'm sorry",
        note: "A sincere and rather personal apology. At work, すみません or 申し訳ありません is preferred.",
        example: ["遅れてごめんなさい。", "I'm sorry I'm late."],
      },
    },
    {
      word: "ごめん",
      reading: "ごめん",
      exampleReading: "ごめん、わすれてた。",
      chapter: 3,
      fr: {
        meaning: "désolé (entre proches)",
        note: "Forme courte de ごめんなさい, réservée aux amis et à la famille. ごめんね est plus doux.",
        example: ["ごめん、忘れてた。", "Désolé, j'avais oublié."],
      },
      en: {
        meaning: "sorry (casual)",
        note: "The short form of ごめんなさい, for friends and family. ごめんね sounds softer.",
        example: ["ごめん、忘れてた。", "Sorry, I forgot."],
      },
    },
    {
      word: "申し訳ありません",
      reading: "もうしわけありません",
      exampleReading: "ごれんらくがおそくなり、もうしわけありません。",
      chapter: 3,
      fr: {
        meaning: "toutes mes excuses",
        note: "Excuse formelle, courante au travail et avec les clients. 申し訳ございません est encore plus poli.",
        example: [
          "ご連絡が遅くなり、申し訳ありません。",
          "Toutes mes excuses pour cette réponse tardive.",
        ],
      },
      en: {
        meaning: "my sincere apologies",
        note: "A formal apology, common at work and with customers. 申し訳ございません is even more polite.",
        example: [
          "ご連絡が遅くなり、申し訳ありません。",
          "My sincere apologies for the late reply.",
        ],
      },
    },
    {
      word: "失礼しました",
      reading: "しつれいしました",
      exampleReading: "しつれいしました。へやをまちがえました。",
      chapter: 3,
      fr: {
        meaning: "pardon, excusez-moi",
        note: "Pour un petit faux pas : une erreur, une interruption, une mauvaise porte. Poli, sans être dramatique.",
        example: ["失礼しました。部屋を間違えました。", "Excusez-moi, je me suis trompé de pièce."],
      },
      en: {
        meaning: "pardon me",
        note: "For a small slip: a mistake, an interruption, the wrong door. Polite without being dramatic.",
        example: ["失礼しました。部屋を間違えました。", "Pardon me, I've got the wrong room."],
      },
    },
    {
      word: "お待たせしました",
      reading: "おまたせしました",
      exampleReading: "おまたせしました。コーヒーです。",
      chapter: 3,
      fr: {
        meaning: "désolé de l'attente",
        note: "Se dit en rejoignant quelqu'un qui attend, ou en apportant une commande, même si l'attente a été courte.",
        example: ["お待たせしました。コーヒーです。", "Voici votre café. Merci d'avoir patienté."],
      },
      en: {
        meaning: "sorry to keep you waiting",
        note: "Said when joining someone who is waiting or when bringing an order, even after a short wait.",
        example: [
          "お待たせしました。コーヒーです。",
          "Sorry to keep you waiting. Here's your coffee.",
        ],
      },
    },
    {
      word: "お邪魔します",
      reading: "おじゃまします",
      exampleReading: "おじゃまします。すてきなおうちですね。",
      chapter: 3,
      fr: {
        meaning: "pardon de vous déranger",
        note: "Se dit en entrant chez quelqu'un. En repartant, on dit お邪魔しました.",
        example: [
          "お邪魔します。素敵なお家ですね。",
          "Pardon de vous déranger. Quelle jolie maison !",
        ],
      },
      en: {
        meaning: "sorry to intrude",
        note: "Said when entering someone's home. When leaving, you say お邪魔しました.",
        example: ["お邪魔します。素敵なお家ですね。", "Sorry to intrude. What a lovely home!"],
      },
    },
    {
      word: "気にしないで",
      reading: "きにしないで",
      exampleReading: "だいじょうぶ、きにしないで。",
      chapter: 3,
      fr: {
        meaning: "ne t'en fais pas",
        note: "Pour rassurer un proche qui s'excuse. Plus poli : 気にしないでください.",
        example: ["大丈夫、気にしないで。", "C'est bon, ne t'en fais pas."],
      },
      en: {
        meaning: "don't worry about it",
        note: "Reassures a friend who is apologizing. More polite: 気にしないでください.",
        example: ["大丈夫、気にしないで。", "It's fine, don't worry about it."],
      },
    },
    {
      word: "さようなら",
      reading: "さようなら",
      exampleReading: "せんせい、さようなら。",
      chapter: 4,
      fr: {
        meaning: "au revoir",
        note: "Les élèves le disent à leur professeur. Entre amis ou entre collègues, il peut sonner distant ou définitif.",
        example: ["先生、さようなら。", "Au revoir, professeur."],
      },
      en: {
        meaning: "goodbye",
        note: "Pupils say it to their teacher. Between friends or colleagues, it can sound distant or final.",
        example: ["先生、さようなら。", "Goodbye, Professor."],
      },
    },
    {
      word: "じゃあね",
      reading: "じゃあね",
      exampleReading: "じゃあね、きをつけて。",
      chapter: 4,
      fr: {
        meaning: "salut, à plus",
        note: "L'au revoir décontracté entre amis. On dit aussi またね, « à la prochaine ».",
        example: ["じゃあね、気をつけて。", "Salut, rentre bien."],
      },
      en: {
        meaning: "see you, bye",
        note: "The relaxed goodbye between friends. またね, “see you again”, is also common.",
        example: ["じゃあね、気をつけて。", "See you, take care."],
      },
    },
    {
      word: "また明日",
      reading: "またあした",
      exampleReading: "じゃあ、またあした。",
      chapter: 4,
      fr: {
        meaning: "à demain",
        note: "À quelqu'un qu'on revoit le lendemain. Le modèle また + moment sert aussi ailleurs : また来週, « à la semaine prochaine ».",
        example: ["じゃあ、また明日。", "Bon, à demain."],
      },
      en: {
        meaning: "see you tomorrow",
        note: "For someone you will see the next day. The pattern また + time works elsewhere too: また来週, “see you next week”.",
        example: ["じゃあ、また明日。", "Well then, see you tomorrow."],
      },
    },
    {
      word: "お先に失礼します",
      reading: "おさきにしつれいします",
      exampleReading: "おさきにしつれいします。またあした。",
      chapter: 4,
      fr: {
        meaning: "je pars avant vous",
        note: "Se dit au travail en quittant ceux qui restent. On répond souvent お疲れさまでした.",
        example: [
          "お先に失礼します。また明日。",
          "Je vous laisse, bonne fin de journée. À demain.",
        ],
      },
      en: {
        meaning: "I'm heading out before you",
        note: "Said at work when you leave before the others. The usual reply is お疲れさまでした.",
        example: ["お先に失礼します。また明日。", "I'm heading out now. See you tomorrow."],
      },
    },
    {
      word: "お疲れさまでした",
      reading: "おつかれさまでした",
      exampleReading: "きょうはおつかれさまでした。",
      chapter: 4,
      fr: {
        meaning: "merci pour votre travail",
        note: "Entre collègues, en fin de journée ou après un effort commun. Il salue le travail accompli et sert aussi d'au revoir.",
        example: ["今日はお疲れさまでした。", "Merci pour votre travail aujourd'hui."],
      },
      en: {
        meaning: "thank you for your hard work",
        note: "Between colleagues, at the end of the day or after a shared effort. It acknowledges the work done and doubles as a goodbye.",
        example: ["今日はお疲れさまでした。", "Thank you for your hard work today."],
      },
    },
    {
      word: "行ってきます",
      reading: "いってきます",
      exampleReading: "いってきます。ろくじにかえるね。",
      chapter: 4,
      fr: {
        meaning: "j'y vais, à tout à l'heure",
        note: "Se dit en quittant la maison, quand on compte y revenir. Ceux qui restent répondent いってらっしゃい.",
        example: ["行ってきます。六時に帰るね。", "J'y vais ! Je rentre à six heures."],
      },
      en: {
        meaning: "I'm off, see you later",
        note: "Said when leaving home and planning to come back. Those who stay answer いってらっしゃい.",
        example: ["行ってきます。六時に帰るね。", "I'm off! I'll be home at six."],
      },
    },
    {
      word: "お大事に",
      reading: "おだいじに",
      exampleReading: "ゆっくりやすんでね。おだいじに。",
      chapter: 4,
      fr: {
        meaning: "soigne-toi bien",
        note: "À une personne malade ou blessée, au moment de la quitter. Plus poli : お大事になさってください.",
        example: ["ゆっくり休んでね。お大事に。", "Repose-toi bien. Soigne-toi."],
      },
      en: {
        meaning: "get well soon",
        note: "Said to someone ill or injured as you part. More polite: お大事になさってください.",
        example: ["ゆっくり休んでね。お大事に。", "Get plenty of rest. Get well soon."],
      },
    },
    {
      word: "おやすみなさい",
      reading: "おやすみなさい",
      exampleReading: "もうねます。おやすみなさい。",
      chapter: 4,
      fr: {
        meaning: "bonne nuit",
        note: "Avant de dormir, ou en se quittant tard le soir. Entre proches, on dit おやすみ.",
        example: ["もう寝ます。おやすみなさい。", "Je vais me coucher. Bonne nuit."],
      },
      en: {
        meaning: "good night",
        note: "Said before bed or when parting late in the evening. With people you are close to, おやすみ is enough.",
        example: ["もう寝ます。おやすみなさい。", "I'm going to bed. Good night."],
      },
    },
  ],
};
