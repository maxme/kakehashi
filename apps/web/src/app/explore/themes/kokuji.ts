import type { Theme } from "./types";

export const theme: Theme = {
  slug: "kokuji",
  heading: "国字",
  title: { fr: "Kokuji, kanji inventés au Japon", en: "Kokuji, kanji invented in Japan" },
  description: {
    fr: "Des kanji créés au Japon, et les mots qui les portent.",
    en: "Kanji made in Japan, and the words that use them.",
  },
  intro: {
    fr: "Tous les kanji ne viennent pas de Chine. Les kokuji, « caractères nationaux », ont été créés au Japon pour écrire des mots japonais, comme 働く ou 峠.",
    en: "Not every kanji comes from China. Kokuji, « national characters », were made in Japan to write Japanese words, such as 働く or 峠.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Paysages et vents", en: "Landscape and wind" },
      intro: {
        fr: "Des mots de montagne, de vent et de carrefour.",
        en: "Words for mountains, winds and crossroads.",
      },
    },
    {
      id: 2,
      title: { fr: "Champs et arbres", en: "Fields and trees" },
      intro: {
        fr: "Ce qui pousse, et ce qui sert dans les rites.",
        en: "What grows, and what is used in rites.",
      },
    },
    {
      id: 3,
      title: { fr: "Gestes et vie quotidienne", en: "Everyday life" },
      intro: {
        fr: "Ce qu'on fait, ce qu'on sent, ce qui vole au-dessus des champs.",
        en: "What we do, what we smell, what flies above the fields.",
      },
    },
    {
      id: 4,
      title: { fr: "Aliments et humeurs", en: "Food and moods" },
      intro: {
        fr: "Ce qu'on mange, et ce qui agace.",
        en: "What we eat, and what gets on our nerves.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "峠",
      reading: "とうげ",
      exampleReading: "とうげをこえると、うみがみえた。",
      chapter: 1,
      fr: {
        meaning: "col, sommet d'une route de montagne",
        note: "Le point le plus haut d'une route qui passe une montagne. 峠を越える veut dire passer le plus dur d'une difficulté.",
        example: ["峠を越えると、海が見えた。", "Une fois le col franchi, on a vu la mer."],
      },
      en: {
        meaning: "mountain pass",
        note: "The high point of a road over a mountain. 峠を越える means to get past the worst part of a difficulty.",
        example: ["峠を越えると、海が見えた。", "Once we crossed the pass, we could see the sea."],
      },
    },
    {
      word: "辻",
      reading: "つじ",
      exampleReading: "つじをみぎにまがってください。",
      chapter: 1,
      fr: {
        meaning: "carrefour",
        note: "Le croisement de deux rues ou de deux chemins. Le mot sert surtout pour donner une direction.",
        example: ["辻を右に曲がってください。", "Tournez à droite au carrefour, s'il vous plaît."],
      },
      en: {
        meaning: "crossroads",
        note: "The place where two streets or paths meet. The word is mostly used to give directions.",
        example: ["辻を右に曲がってください。", "Please turn right at the crossroads."],
      },
    },
    {
      word: "凩",
      reading: "こがらし",
      exampleReading: "こがらしにまどがゆれている。",
      chapter: 1,
      fr: {
        meaning: "vent froid de l'hiver qui fait tomber les feuilles",
        note: "Un mot de saison, très présent dans les haïkus d'hiver.",
        example: ["凩に窓が揺れている。", "Le vent d'hiver fait trembler la fenêtre."],
      },
      en: {
        meaning: "cold winter wind that strips the trees",
        note: "A word of the season, very common in winter haiku.",
        example: ["凩に窓が揺れている。", "The winter wind is rattling the window."],
      },
    },
    {
      word: "颪",
      reading: "おろし",
      exampleReading: "ふゆのおろしがむらをひやす。",
      chapter: 1,
      fr: {
        meaning: "vent froid qui descend de la montagne",
        note: "Le mot se trouve surtout dans des noms composés.",
        example: ["冬の颪が村を冷やす。", "Le vent froid de la montagne refroidit le village."],
      },
      en: {
        meaning: "cold wind blowing down from the mountains",
        note: "The word is mostly found in compound names.",
        example: ["冬の颪が村を冷やす。", "The cold wind off the mountain chills the village."],
      },
    },
    {
      word: "俣",
      reading: "また",
      exampleReading: "かわがふたつのまたにわかれる。",
      chapter: 1,
      fr: {
        meaning: "bras (d'un fleuve), fourche",
        note: "Le mot se trouve surtout dans des noms de lieux.",
        example: ["川が二つの俣に分かれる。", "La rivière se divise en deux bras."],
      },
      en: {
        meaning: "branch (of a river), fork",
        note: "The word is mostly found in place names.",
        example: ["川が二つの俣に分かれる。", "The river splits into two branches."],
      },
    },
    {
      word: "畑",
      reading: "はたけ",
      exampleReading: "はたけでトマトをそだてている。",
      chapter: 2,
      fr: {
        meaning: "champ cultivé sans eau",
        note: "畑 désigne les cultures sèches, par opposition à la rizière 田.",
        example: ["畑でトマトを育てている。", "Il fait pousser des tomates dans son potager."],
      },
      en: {
        meaning: "dry field, vegetable plot",
        note: "畑 is a dry field, as opposed to the rice paddy 田.",
        example: ["畑でトマトを育てている。", "He grows tomatoes in his vegetable plot."],
      },
    },
    {
      word: "榊",
      reading: "さかき",
      exampleReading: "じんじゃでさかきのえだをおそなえする。",
      chapter: 2,
      fr: {
        meaning: "sakaki, arbre sacré du shintô",
        note: "Ses branches décorent les sanctuaires et servent d'offrandes.",
        example: [
          "神社で榊の枝をお供えする。",
          "Au sanctuaire, on fait une offrande de branches de sakaki.",
        ],
      },
      en: {
        meaning: "sakaki, a sacred tree of Shinto",
        note: "Its branches decorate shrines and are used as offerings.",
        example: ["神社で榊の枝をお供えする。", "At the shrine, they offer branches of sakaki."],
      },
    },
    {
      word: "樫",
      reading: "かし",
      exampleReading: "かしのきのしたでほんをよんだ。",
      chapter: 2,
      fr: {
        meaning: "chêne à feuilles persistantes",
        note: "Un arbre de forêt, au bois dur.",
        example: ["樫の木の下で本を読んだ。", "J'ai lu un livre sous un chêne."],
      },
      en: {
        meaning: "evergreen oak",
        note: "A forest tree with hard wood.",
        example: ["樫の木の下で本を読んだ。", "I read a book under an oak tree."],
      },
    },
    {
      word: "働く",
      reading: "はたらく",
      exampleReading: "まいにち、あさからばんまではたらいています。",
      chapter: 3,
      fr: {
        meaning: "travailler",
        note: "働 est un kokuji : le caractère a été créé au Japon et n'existe pas en chinois.",
        example: [
          "毎日、朝から晩まで働いています。",
          "Il travaille du matin au soir, tous les jours.",
        ],
      },
      en: {
        meaning: "to work",
        note: "働 is a kokuji: the character was made in Japan and is not used in Chinese.",
        example: [
          "毎日、朝から晩まで働いています。",
          "He works from morning till night, every day.",
        ],
      },
    },
    {
      word: "込む",
      reading: "こむ",
      exampleReading: "でんしゃがとてもこんでいた。",
      chapter: 3,
      fr: {
        meaning: "être bondé, plein de monde",
        note: "込 est un kokuji. On le retrouve dans 申し込む, « s'inscrire, faire une demande ».",
        example: ["電車がとても込んでいた。", "Le train était très bondé."],
      },
      en: {
        meaning: "to be crowded",
        note: "込 is a kokuji. It appears in 申し込む, « to sign up, to apply ».",
        example: ["電車がとても込んでいた。", "The train was very crowded."],
      },
    },
    {
      word: "躾",
      reading: "しつけ",
      exampleReading: "こどものしつけはかていからはじまる。",
      chapter: 3,
      fr: {
        meaning: "éducation, bonnes manières",
        note: "躾 est un kokuji. Le mot désigne l'apprentissage des bonnes manières, surtout chez l'enfant.",
        example: ["子どもの躾は家庭から始まる。", "L'éducation des enfants commence à la maison."],
      },
      en: {
        meaning: "upbringing, good manners",
        note: "躾 is a kokuji. The word means learning good manners, mostly for children.",
        example: ["子どもの躾は家庭から始まる。", "A child's upbringing begins at home."],
      },
    },
    {
      word: "匂い",
      reading: "におい",
      exampleReading: "どこからか、いいにおいがする。",
      chapter: 3,
      fr: {
        meaning: "odeur, parfum",
        note: "匂 est un kokuji. 匂い peut être agréable ou non ; 臭い désigne plutôt une mauvaise odeur.",
        example: ["どこからか、いい匂いがする。", "Ça sent bon, mais je ne sais pas d'où."],
      },
      en: {
        meaning: "smell, scent",
        note: "匂 is a kokuji. 匂い can be pleasant or not; 臭い usually means a bad smell.",
        example: ["どこからか、いい匂いがする。", "There is a nice smell coming from somewhere."],
      },
    },
    {
      word: "凧",
      reading: "たこ",
      exampleReading: "こうえんでたこをあげた。",
      chapter: 3,
      fr: {
        meaning: "cerf-volant",
        note: "凧 est un kokuji. 凧揚げ désigne le jeu de cerf-volant.",
        example: ["公園で凧を揚げた。", "Nous avons fait voler un cerf-volant dans le parc."],
      },
      en: {
        meaning: "kite",
        note: "凧 is a kokuji. 凧揚げ means flying a kite.",
        example: ["公園で凧を揚げた。", "We flew a kite in the park."],
      },
    },
    {
      word: "鰯",
      reading: "いわし",
      exampleReading: "いわしのかんづめをかった。",
      chapter: 4,
      fr: {
        meaning: "sardine",
        note: "鰯 est un kokuji, un caractère de poisson créé au Japon.",
        example: ["鰯の缶詰を買った。", "J'ai acheté une boîte de sardines."],
      },
      en: {
        meaning: "sardine",
        note: "鰯 is a kokuji, a fish character made in Japan.",
        example: ["鰯の缶詰を買った。", "I bought a can of sardines."],
      },
    },
    {
      word: "籾",
      reading: "もみ",
      exampleReading: "もみをとるとげんまいになる。",
      chapter: 4,
      fr: {
        meaning: "riz paddy, riz avec sa balle",
        note: "籾 est un kokuji. La balle qui l'entoure s'appelle 籾殻.",
        example: ["籾を取ると玄米になる。", "Quand on enlève la balle, on obtient du riz complet."],
      },
      en: {
        meaning: "unhulled rice, paddy",
        note: "籾 is a kokuji. The husk around it is called 籾殻.",
        example: ["籾を取ると玄米になる。", "Once the husks are removed, you get brown rice."],
      },
    },
    {
      word: "糀",
      reading: "こうじ",
      exampleReading: "こうじでみそをしこむ。",
      chapter: 4,
      fr: {
        meaning: "koji, riz ensemencé de moisissure",
        note: "Base du miso et du saké. Le mot s'écrit aussi 麹.",
        example: ["糀で味噌を仕込む。", "On prépare le miso avec du koji."],
      },
      en: {
        meaning: "koji, rice inoculated with mold",
        note: "The base of miso and sake. The word is also written 麹.",
        example: ["糀で味噌を仕込む。", "They make miso with koji."],
      },
    },
    {
      word: "癪",
      reading: "しゃく",
      exampleReading: "あのたいどはしゃくにさわる。",
      chapter: 4,
      fr: {
        meaning: "agacement, irritation",
        note: "癪に障る veut dire « agacer, taper sur les nerfs ». 癪 est un kokuji.",
        example: ["あの態度は癪に障る。", "Son attitude m'agace."],
      },
      en: {
        meaning: "irritation, annoyance",
        note: "癪に障る means « to get on one's nerves ». 癪 is a kokuji.",
        example: ["あの態度は癪に障る。", "His attitude gets on my nerves."],
      },
    },
  ],
};
