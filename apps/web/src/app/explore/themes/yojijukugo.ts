import type { Theme } from "./types";

export const theme: Theme = {
  slug: "yojijukugo",
  heading: "四字熟語",
  title: { fr: "Expressions en quatre kanji", en: "Four-character idioms" },
  description: {
    fr: "Des expressions de quatre kanji, à reconnaître d'un coup d'œil.",
    en: "Four-kanji idioms, recognized at a glance.",
  },
  intro: {
    fr: "Quatre kanji suffisent parfois à dire une vie d'efforts, une rencontre ou un cœur qui hésite : en voici quelques-uns, à lire sans se presser.",
    en: "Four kanji are sometimes enough to tell of a lifetime of effort, a chance meeting or a wavering heart: here are a few, to be read at your own pace.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Persévérance", en: "Perseverance" },
      intro: {
        fr: "Se décider, tenir bon, se relever : les mots de l'effort.",
        en: "Making up your mind, holding on, getting back up: the words of effort.",
      },
    },
    {
      id: 2,
      title: { fr: "Relations", en: "Relationships" },
      intro: {
        fr: "Ce qui se passe entre les gens, de la première rencontre à l'entente parfaite.",
        en: "What happens between people, from a first meeting to perfect harmony.",
      },
    },
    {
      id: 3,
      title: { fr: "Jugement", en: "Judgment" },
      intro: {
        fr: "Réfléchir, hésiter, trancher, et parfois se tromper.",
        en: "Thinking, hesitating, deciding, and sometimes getting it wrong.",
      },
    },
    {
      id: 4,
      title: { fr: "Émotions", en: "Emotions" },
      intro: {
        fr: "De l'enthousiasme à l'abattement, les mouvements du cœur.",
        en: "From excitement to dejection, the movements of the heart.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "七転八起",
      reading: "しちてんはっき",
      exampleReading: "しちてんはっきのせいしんで、もういちどちょうせんします。",
      chapter: 1,
      fr: {
        meaning: "se relever après chaque échec",
        note: "Mot à mot : « sept chutes, huit relèvements ». À l'oral, on dit souvent 七転び八起き (ななころびやおき), de même sens.",
        example: [
          "七転八起の精神で、もう一度挑戦します。",
          "Je ne baisse pas les bras : je vais retenter ma chance.",
        ],
      },
      en: {
        meaning: "never giving up",
        note: "Literally “seven falls, eight rises”. In speech, 七転び八起き (ななころびやおき) is often used with the same meaning.",
        example: [
          "七転八起の精神で、もう一度挑戦します。",
          "I won't let failure stop me: I'm going to try again.",
        ],
      },
    },
    {
      word: "一念発起",
      reading: "いちねんほっき",
      exampleReading: "ちちはいちねんほっきして、たばこをやめた。",
      chapter: 1,
      fr: {
        meaning: "prendre une grande résolution",
        note: "S'emploie avec する, quand on décide de changer quelque chose dans sa vie. Attention à la lecture : 発 se lit ici ほっ.",
        example: [
          "父は一念発起して、たばこをやめた。",
          "Mon père a pris son courage à deux mains et a arrêté de fumer.",
        ],
      },
      en: {
        meaning: "making a firm resolution",
        note: "Used with する when someone decides to change something in their life. Watch the reading: 発 is read ほっ here.",
        example: [
          "父は一念発起して、たばこをやめた。",
          "My father made up his mind and quit smoking.",
        ],
      },
    },
    {
      word: "初志貫徹",
      reading: "しょしかんてつ",
      exampleReading: "かのじょはしょしかんてつして、いしゃになった。",
      chapter: 1,
      fr: {
        meaning: "aller au bout de son projet",
        note: "Tenir jusqu'au bout ce qu'on avait décidé au départ. Plutôt soutenu, l'expression sert volontiers de devise.",
        example: [
          "彼女は初志貫徹して、医者になった。",
          "Fidèle à son projet de départ, elle est devenue médecin.",
        ],
      },
      en: {
        meaning: "seeing your goal through",
        note: "Sticking to the end with what you first set out to do. Rather formal, and a popular choice as a motto.",
        example: [
          "彼女は初志貫徹して、医者になった。",
          "She stayed true to her original goal and became a doctor.",
        ],
      },
    },
    {
      word: "臥薪嘗胆",
      reading: "がしんしょうたん",
      exampleReading: "がしんしょうたんのすえ、チームはついにゆうしょうした。",
      chapter: 1,
      fr: {
        meaning: "endurer en préparant sa revanche",
        note: "Supporter de longues épreuves pour atteindre son but, souvent après une défaite. Expression littéraire, surtout écrite.",
        example: [
          "臥薪嘗胆の末、チームはついに優勝した。",
          "Après des années à ronger son frein, l'équipe a enfin remporté le titre.",
        ],
      },
      en: {
        meaning: "enduring hardship to come back",
        note: "Bearing long hardship to reach a goal, often after a defeat. A literary expression, mostly written.",
        example: [
          "臥薪嘗胆の末、チームはついに優勝した。",
          "After years of biding its time, the team finally won the title.",
        ],
      },
    },
    {
      word: "一生懸命",
      reading: "いっしょうけんめい",
      exampleReading: "こどもたちはいっしょうけんめいれんしゅうしている。",
      chapter: 1,
      fr: {
        meaning: "de toutes ses forces",
        note: "Très courant, à l'oral comme à l'écrit. S'emploie comme adverbe, avec ou sans に.",
        example: [
          "子供たちは一生懸命練習している。",
          "Les enfants s'entraînent de toutes leurs forces.",
        ],
      },
      en: {
        meaning: "with all your might",
        note: "Very common in both speech and writing. Used as an adverb, with or without に.",
        example: [
          "子供たちは一生懸命練習している。",
          "The children are practicing as hard as they can.",
        ],
      },
    },
    {
      word: "不撓不屈",
      reading: "ふとうふくつ",
      exampleReading: "ふとうふくつのせいしんでこんなんをのりこえた。",
      chapter: 1,
      fr: {
        meaning: "volonté inébranlable",
        note: "Ne plier devant aucune difficulté. Registre soutenu : discours, devises, portraits. Se rencontre surtout dans 不撓不屈の精神.",
        example: [
          "不撓不屈の精神で困難を乗り越えた。",
          "Il a surmonté les difficultés grâce à une volonté de fer.",
        ],
      },
      en: {
        meaning: "indomitable, unyielding",
        note: "Not bending before any difficulty. Formal: speeches, mottos, profiles. Mostly seen in 不撓不屈の精神.",
        example: [
          "不撓不屈の精神で困難を乗り越えた。",
          "He overcame the hardships with an indomitable spirit.",
        ],
      },
    },
    {
      word: "粉骨砕身",
      reading: "ふんこつさいしん",
      exampleReading: "かいしゃのためにふんこつさいしんするかくごです。",
      chapter: 1,
      fr: {
        meaning: "se donner corps et âme",
        note: "Mot à mot : « os en poudre, corps brisé ». Formule solennelle, qu'on entend quand quelqu'un prend de nouvelles fonctions.",
        example: [
          "会社のために粉骨砕身する覚悟です。",
          "Je suis prêt à me donner corps et âme pour l'entreprise.",
        ],
      },
      en: {
        meaning: "giving it your all",
        note: "Literally “bones to powder, body crushed”. A solemn phrase, heard when someone takes up a new position.",
        example: [
          "会社のために粉骨砕身する覚悟です。",
          "I am ready to give the company everything I have.",
        ],
      },
    },
    {
      word: "有言実行",
      reading: "ゆうげんじっこう",
      exampleReading: "かれはゆうげんじっこうのひとだから、しんらいできる。",
      chapter: 1,
      fr: {
        meaning: "faire ce qu'on a dit",
        note: "Annoncer son objectif, puis le réaliser. C'est un compliment, courant à l'oral comme à l'écrit.",
        example: [
          "彼は有言実行の人だから、信頼できる。",
          "On peut lui faire confiance : il fait toujours ce qu'il dit.",
        ],
      },
      en: {
        meaning: "being true to your word",
        note: "Announcing a goal, then carrying it out. It is a compliment, common in both speech and writing.",
        example: [
          "彼は有言実行の人だから、信頼できる。",
          "You can trust him: he does what he says he'll do.",
        ],
      },
    },
    {
      word: "以心伝心",
      reading: "いしんでんしん",
      exampleReading: "あねとはいしんでんしんで、なにもいわなくてもつうじる。",
      chapter: 2,
      fr: {
        meaning: "se comprendre sans un mot",
        note: "Se dit de proches qui devinent leurs pensées. Le ton est chaleureux, à l'oral comme à l'écrit.",
        example: [
          "姉とは以心伝心で、何も言わなくても通じる。",
          "Avec ma grande sœur, on se comprend sans avoir besoin de parler.",
        ],
      },
      en: {
        meaning: "understanding without words",
        note: "Said of people so close that they sense each other's thoughts. Warm in tone, in speech and writing alike.",
        example: [
          "姉とは以心伝心で、何も言わなくても通じる。",
          "My older sister and I understand each other without saying a word.",
        ],
      },
    },
    {
      word: "一期一会",
      reading: "いちごいちえ",
      exampleReading: "たびのであいは、いちごいちえだとおもう。",
      chapter: 2,
      fr: {
        meaning: "une rencontre unique",
        note: "Idée liée à la cérémonie du thé : chaque rencontre n'a lieu qu'une fois, il faut donc la chérir. Lecture particulière : 期 se lit ici ご.",
        example: [
          "旅の出会いは、一期一会だと思う。",
          "Je crois que chaque rencontre de voyage est unique.",
        ],
      },
      en: {
        meaning: "a once-in-a-lifetime encounter",
        note: "An idea tied to the tea ceremony: each meeting happens only once, so it should be treasured. Unusual reading: 期 is read ご here.",
        example: [
          "旅の出会いは、一期一会だと思う。",
          "I believe every encounter on a journey is one of a kind.",
        ],
      },
    },
    {
      word: "切磋琢磨",
      reading: "せっさたくま",
      exampleReading: "なかまとせっさたくましながら、うでをみがいた。",
      chapter: 2,
      fr: {
        meaning: "progresser en se stimulant mutuellement",
        note: "Se dit d'amis, de collègues ou de rivaux qui se tirent vers le haut. Fréquent dans les discours et à l'école.",
        example: [
          "仲間と切磋琢磨しながら、腕を磨いた。",
          "Avec mes camarades, nous nous sommes perfectionnés en nous poussant les uns les autres.",
        ],
      },
      en: {
        meaning: "pushing each other to improve",
        note: "Said of friends, colleagues or rivals who bring out the best in one another. Common in speeches and at school.",
        example: [
          "仲間と切磋琢磨しながら、腕を磨いた。",
          "My peers and I honed our skills by pushing one another.",
        ],
      },
    },
    {
      word: "和気藹々",
      reading: "わきあいあい",
      exampleReading: "かいぎはわきあいあいとしたふんいきですすんだ。",
      chapter: 2,
      fr: {
        meaning: "dans une ambiance chaleureuse",
        note: "Décrit un groupe où l'on s'entend bien, le plus souvent avec と ou とした. S'écrit fréquemment 和気あいあい, car 藹 est un kanji rare.",
        example: [
          "会議は和気藹々とした雰囲気で進んだ。",
          "La réunion s'est déroulée dans une ambiance chaleureuse.",
        ],
      },
      en: {
        meaning: "friendly and harmonious",
        note: "Describes a group that gets along well, usually with と or とした. Often written 和気あいあい, since 藹 is a rare kanji.",
        example: [
          "会議は和気藹々とした雰囲気で進んだ。",
          "The meeting went ahead in a warm, friendly atmosphere.",
        ],
      },
    },
    {
      word: "意気投合",
      reading: "いきとうごう",
      exampleReading: "ふたりはりょこうのはなしでいきとうごうした。",
      chapter: 2,
      fr: {
        meaning: "sympathiser tout de suite",
        note: "S'emploie avec する, surtout pour des gens qui viennent de se rencontrer. Courant et naturel à l'oral.",
        example: [
          "二人は旅行の話で意気投合した。",
          "Ils ont tout de suite accroché en parlant de voyages.",
        ],
      },
      en: {
        meaning: "hitting it off",
        note: "Used with する, especially for people who have just met. Common and natural in conversation.",
        example: [
          "二人は旅行の話で意気投合した。",
          "The two of them hit it off talking about travel.",
        ],
      },
    },
    {
      word: "相思相愛",
      reading: "そうしそうあい",
      exampleReading: "あのふたりはそうしそうあいのなかだ。",
      chapter: 2,
      fr: {
        meaning: "amour réciproque",
        note: "Se dit d'un couple dont les sentiments sont partagés. Aussi employé avec humour, par exemple pour un joueur et le club qui le veut.",
        example: ["あの二人は相思相愛の仲だ。", "Ces deux-là s'aiment d'un amour partagé."],
      },
      en: {
        meaning: "mutual love",
        note: "Said of a couple who feel the same way about each other. Also used playfully, for instance of a player and the club that wants them.",
        example: ["あの二人は相思相愛の仲だ。", "Those two are deeply in love with each other."],
      },
    },
    {
      word: "一致団結",
      reading: "いっちだんけつ",
      exampleReading: "クラスがいっちだんけつして、ぶんかさいをせいこうさせた。",
      chapter: 2,
      fr: {
        meaning: "s'unir comme un seul homme",
        note: "S'emploie avec する, quand un groupe se rassemble autour d'un but. Fréquent dans les appels à l'effort collectif.",
        example: [
          "クラスが一致団結して、文化祭を成功させた。",
          "Toute la classe s'est serré les coudes et la fête de l'école a été une réussite.",
        ],
      },
      en: {
        meaning: "uniting as one",
        note: "Used with する when a group comes together around a goal. Common in calls for a joint effort.",
        example: [
          "クラスが一致団結して、文化祭を成功させた。",
          "The whole class pulled together and made the school festival a success.",
        ],
      },
    },
    {
      word: "十人十色",
      reading: "じゅうにんといろ",
      exampleReading: "このみはじゅうにんといろだ。",
      chapter: 2,
      fr: {
        meaning: "à chacun ses goûts",
        note: "Mot à mot : « dix personnes, dix couleurs ». Courant pour rappeler que chacun est différent. Attention : 十 se lit d'abord じゅう, puis と.",
        example: ["好みは十人十色だ。", "Les goûts et les couleurs, ça ne se discute pas."],
      },
      en: {
        meaning: "to each their own",
        note: "Literally “ten people, ten colors”. A common way to say that everyone is different. Note that 十 is read じゅう first, then と.",
        example: ["好みは十人十色だ。", "Everyone has their own tastes."],
      },
    },
    {
      word: "優柔不断",
      reading: "ゆうじゅうふだん",
      exampleReading: "ゆうじゅうふだんなので、メニューをえらぶのにじかんがかかる。",
      chapter: 3,
      fr: {
        meaning: "indécis",
        note: "S'emploie avec な, et c'est plutôt un défaut. Très courant dans la conversation, souvent pour parler de soi.",
        example: [
          "優柔不断なので、メニューを選ぶのに時間がかかる。",
          "Je suis du genre indécis : je mets un temps fou à choisir au restaurant.",
        ],
      },
      en: {
        meaning: "indecisive",
        note: "Used with な, and rather a flaw. Very common in conversation, often when talking about oneself.",
        example: [
          "優柔不断なので、メニューを選ぶのに時間がかかる。",
          "I'm so indecisive that it takes me ages to choose from a menu.",
        ],
      },
    },
    {
      word: "試行錯誤",
      reading: "しこうさくご",
      exampleReading: "しこうさくごをかさねて、やっとかんせいした。",
      chapter: 3,
      fr: {
        meaning: "procéder par tâtonnements",
        note: "Essayer, se tromper, recommencer. Courant au travail comme dans la vie quotidienne, souvent avec 重ねる ou する.",
        example: [
          "試行錯誤を重ねて、やっと完成した。",
          "Après bien des essais et des erreurs, c'est enfin terminé.",
        ],
      },
      en: {
        meaning: "trial and error",
        note: "Trying, failing, starting over. Common at work and in daily life, often with 重ねる or する.",
        example: [
          "試行錯誤を重ねて、やっと完成した。",
          "After a lot of trial and error, it's finally finished.",
        ],
      },
    },
    {
      word: "理路整然",
      reading: "りろせいぜん",
      exampleReading: "そのせつめいはりろせいぜんとしていた。",
      chapter: 3,
      fr: {
        meaning: "logique et bien construit",
        note: "Qualifie un discours ou un raisonnement clair, le plus souvent avec と ou とした. Registre plutôt écrit ou soigné.",
        example: [
          "その説明は理路整然としていた。",
          "L'explication était claire et parfaitement construite.",
        ],
      },
      en: {
        meaning: "logical and well-argued",
        note: "Describes clear speech or reasoning, usually with と or とした. Leans toward writing or careful speech.",
        example: [
          "その説明は理路整然としていた。",
          "The explanation was clear and perfectly logical.",
        ],
      },
    },
    {
      word: "単刀直入",
      reading: "たんとうちょくにゅう",
      exampleReading: "たんとうちょくにゅうなしつもんで、すこしおどろいた。",
      chapter: 3,
      fr: {
        meaning: "sans détour",
        note: "Aller droit au but, sans préambule. 単刀直入に prépare poliment une question directe, notamment au travail.",
        example: [
          "単刀直入な質問で、少し驚いた。",
          "La question était si directe que j'en ai été un peu surpris.",
        ],
      },
      en: {
        meaning: "straight to the point",
        note: "Getting to the point with no preamble. 単刀直入に is a polite way to lead into a direct question, notably at work.",
        example: [
          "単刀直入な質問で、少し驚いた。",
          "The question was so direct that it took me a little by surprise.",
        ],
      },
    },
    {
      word: "臨機応変",
      reading: "りんきおうへん",
      exampleReading: "てんきにあわせて、りんきおうへんによていをかえよう。",
      chapter: 3,
      fr: {
        meaning: "s'adapter aux circonstances",
        note: "Réagir avec souplesse à l'imprévu, le plus souvent avec に. Qualité appréciée au travail, où l'expression est courante.",
        example: [
          "天気に合わせて、臨機応変に予定を変えよう。",
          "Restons souples et adaptons le programme à la météo.",
        ],
      },
      en: {
        meaning: "adapting to the situation",
        note: "Responding flexibly to the unexpected, usually with に. A valued quality at work, where the expression is common.",
        example: [
          "天気に合わせて、臨機応変に予定を変えよう。",
          "Let's stay flexible and change our plans to suit the weather.",
        ],
      },
    },
    {
      word: "一石二鳥",
      reading: "いっせきにちょう",
      exampleReading: "じてんしゃつうきんは、うんどうにもせつやくにもなっていっせきにちょうだ。",
      chapter: 3,
      fr: {
        meaning: "faire d'une pierre deux coups",
        note: "Mot à mot : « une pierre, deux oiseaux ». Très courant, à l'oral comme à l'écrit.",
        example: [
          "自転車通勤は、運動にも節約にもなって一石二鳥だ。",
          "Aller au travail à vélo, c'est faire d'une pierre deux coups : du sport et des économies.",
        ],
      },
      en: {
        meaning: "two birds with one stone",
        note: "Literally “one stone, two birds”. Very common in both speech and writing.",
        example: [
          "自転車通勤は、運動にも節約にもなって一石二鳥だ。",
          "Cycling to work kills two birds with one stone: you get exercise and save money.",
        ],
      },
    },
    {
      word: "本末転倒",
      reading: "ほんまつてんとう",
      exampleReading: "しごとのためにけんこうをうしなうのは、ほんまつてんとうだ。",
      chapter: 3,
      fr: {
        meaning: "inverser les priorités",
        note: "Critique une situation où l'accessoire passe avant l'essentiel. Courant dans les débats et les articles, mais aussi à l'oral.",
        example: [
          "仕事のために健康を失うのは、本末転倒だ。",
          "Perdre la santé pour son travail, c'est marcher sur la tête.",
        ],
      },
      en: {
        meaning: "getting your priorities backwards",
        note: "Criticizes a situation where a side issue comes before what matters. Common in debates and articles, and in speech too.",
        example: [
          "仕事のために健康を失うのは、本末転倒だ。",
          "Ruining your health for the sake of work is getting your priorities backwards.",
        ],
      },
    },
    {
      word: "自業自得",
      reading: "じごうじとく",
      exampleReading: "べんきょうしなかったのだから、ふごうかくはじごうじとくだ。",
      chapter: 3,
      fr: {
        meaning: "l'avoir bien cherché",
        note: "Se dit des conséquences fâcheuses de ses propres actes. Assez dur envers autrui. Lecture à retenir : 業 se lit ici ごう.",
        example: [
          "勉強しなかったのだから、不合格は自業自得だ。",
          "Il n'a pas travaillé : s'il a échoué, il l'a bien cherché.",
        ],
      },
      en: {
        meaning: "getting what you deserve",
        note: "Said of the bad consequences of one's own actions. Quite harsh when aimed at others. Remember the reading: 業 is ごう here.",
        example: [
          "勉強しなかったのだから、不合格は自業自得だ。",
          "He didn't study, so he has only himself to blame for failing.",
        ],
      },
    },
    {
      word: "喜怒哀楽",
      reading: "きどあいらく",
      exampleReading: "おとうとはきどあいらくがはげしい。",
      chapter: 4,
      fr: {
        meaning: "toute la gamme des émotions",
        note: "Réunit joie, colère, tristesse et plaisir. S'emploie comme nom pour parler des émotions en général, à l'oral comme à l'écrit.",
        example: ["弟は喜怒哀楽が激しい。", "Mon petit frère passe facilement du rire aux larmes."],
      },
      en: {
        meaning: "the full range of emotions",
        note: "Brings together joy, anger, sorrow and pleasure. Used as a noun for emotions in general, in speech and writing.",
        example: ["弟は喜怒哀楽が激しい。", "My little brother is very emotional."],
      },
    },
    {
      word: "無我夢中",
      reading: "むがむちゅう",
      exampleReading: "むがむちゅうでえきまではしった。",
      chapter: 4,
      fr: {
        meaning: "absorbé au point de s'oublier",
        note: "Être si pris par l'action qu'on ne pense plus à rien d'autre. S'emploie surtout avec で.",
        example: [
          "無我夢中で駅まで走った。",
          "J'ai couru jusqu'à la gare sans penser à rien d'autre.",
        ],
      },
      en: {
        meaning: "completely lost in something",
        note: "Being so caught up in the action that nothing else exists. Mostly used with で.",
        example: [
          "無我夢中で駅まで走った。",
          "I ran to the station, oblivious to everything else.",
        ],
      },
    },
    {
      word: "一喜一憂",
      reading: "いっきいちゆう",
      exampleReading: "しあいのけっかにいっきいちゆうする。",
      chapter: 4,
      fr: {
        meaning: "passer de la joie à l'inquiétude",
        note: "Se réjouir ou s'inquiéter à chaque nouvelle. S'emploie avec する, souvent pour conseiller de garder son calme.",
        example: [
          "試合の結果に一喜一憂する。",
          "On se réjouit ou on se désole au gré des résultats.",
        ],
      },
      en: {
        meaning: "swinging between joy and worry",
        note: "Cheering up or worrying at every bit of news. Used with する, often in advice to stay calm.",
        example: [
          "試合の結果に一喜一憂する。",
          "My mood goes up and down with every match result.",
        ],
      },
    },
    {
      word: "七転八倒",
      reading: "しちてんばっとう",
      exampleReading: "よなかにはらがいたくて、しちてんばっとうした。",
      chapter: 4,
      fr: {
        meaning: "se tordre de douleur",
        note: "Se rouler par terre tant on souffre. À ne pas confondre avec 七転八起, qui parle de se relever.",
        example: [
          "夜中に腹が痛くて、七転八倒した。",
          "En pleine nuit, j'ai eu si mal au ventre que je me tordais de douleur.",
        ],
      },
      en: {
        meaning: "writhing in agony",
        note: "Rolling around because the pain is so bad. Not to be confused with 七転八起, which is about getting back up.",
        example: [
          "夜中に腹が痛くて、七転八倒した。",
          "In the middle of the night, my stomach hurt so much that I was writhing in agony.",
        ],
      },
    },
    {
      word: "意気消沈",
      reading: "いきしょうちん",
      exampleReading: "しけんにおちて、いきしょうちんしている。",
      chapter: 4,
      fr: {
        meaning: "abattu, découragé",
        note: "Perdre tout entrain après un échec ou une mauvaise nouvelle. S'emploie avec する ; un peu plus soutenu que 落ち込む.",
        example: [
          "試験に落ちて、意気消沈している。",
          "Il a raté son examen et il est complètement abattu.",
        ],
      },
      en: {
        meaning: "dejected, disheartened",
        note: "Losing all your spirit after a failure or bad news. Used with する; a little more formal than 落ち込む.",
        example: [
          "試験に落ちて、意気消沈している。",
          "He failed the exam and is feeling utterly dejected.",
        ],
      },
    },
    {
      word: "疑心暗鬼",
      reading: "ぎしんあんき",
      exampleReading: "うわさをきいて、みんながぎしんあんきになった。",
      chapter: 4,
      fr: {
        meaning: "voir le mal partout",
        note: "Quand on doute, tout finit par paraître suspect. Le plus souvent avec になる ; courant dans la presse et les récits.",
        example: [
          "噂を聞いて、みんなが疑心暗鬼になった。",
          "Depuis cette rumeur, tout le monde se méfie de tout le monde.",
        ],
      },
      en: {
        meaning: "seeing threats everywhere",
        note: "Once you start to doubt, everything looks suspicious. Usually with になる; common in the press and in stories.",
        example: [
          "噂を聞いて、みんなが疑心暗鬼になった。",
          "After hearing the rumor, everyone grew suspicious of everything.",
        ],
      },
    },
    {
      word: "茫然自失",
      reading: "ぼうぜんじしつ",
      exampleReading: "とつぜんのしらせに、かれはぼうぜんじしつとなった。",
      chapter: 4,
      fr: {
        meaning: "hébété, sous le choc",
        note: "Rester sans réaction après un choc. Expression surtout écrite, que l'on trouve aussi sous la forme 呆然自失.",
        example: [
          "突然の知らせに、彼は茫然自失となった。",
          "À cette nouvelle soudaine, il est resté hébété.",
        ],
      },
      en: {
        meaning: "stunned, in a daze",
        note: "Being unable to react after a shock. Mostly written, and also found as 呆然自失.",
        example: ["突然の知らせに、彼は茫然自失となった。", "The sudden news left him in a daze."],
      },
    },
    {
      word: "感慨無量",
      reading: "かんがいむりょう",
      exampleReading: "むすめのそつぎょうしきをむかえ、かんがいむりょうです。",
      chapter: 4,
      fr: {
        meaning: "profondément ému",
        note: "Émotion immense devant un moment longtemps attendu. Registre soigné, fréquent dans les discours et les remerciements.",
        example: [
          "娘の卒業式を迎え、感慨無量です。",
          "Voici venu le jour de la remise des diplômes de ma fille : je suis profondément ému.",
        ],
      },
      en: {
        meaning: "deeply moved",
        note: "Immense emotion at a long-awaited moment. Polished in tone, and common in speeches and words of thanks.",
        example: [
          "娘の卒業式を迎え、感慨無量です。",
          "My daughter's graduation day has come, and I am deeply moved.",
        ],
      },
    },
  ],
};
