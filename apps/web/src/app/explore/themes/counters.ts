import type { Theme } from "./types";

export const theme: Theme = {
  slug: "counters",
  heading: "助数詞",
  title: { fr: "Compteurs", en: "Counters" },
  description: {
    fr: "Les mots qu'on place après un nombre, et leurs lectures irrégulières.",
    en: "The words placed after a number, and their irregular readings.",
  },
  intro: {
    fr: "En japonais, un nombre ne suffit pas pour compter : un petit mot le suit, qui dit quelle sorte de chose on compte, et change parfois de son au passage.",
    en: "In Japanese, a number is not enough to count with: a small word follows it, saying what kind of thing is being counted, and sometimes changing its sound along the way.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Objets fins et plats", en: "Thin, flat things" },
      intro: {
        fr: "Le papier et le tissu, d'abord : ce qui se feuillette, se plie ou s'étale au sol.",
        en: "Paper and cloth first: things you leaf through, fold or lay on the floor.",
      },
    },
    {
      id: 2,
      title: { fr: "Objets longs", en: "Long things" },
      intro: {
        fr: "Bouteilles, baguettes, trains et navires : ce qui s'étire ou s'aligne, et les paires qui vont avec.",
        en: "Bottles, chopsticks, trains and ships: things that stretch out or line up, and the pairs that go with them.",
      },
    },
    {
      id: 3,
      title: { fr: "Animaux et personnes", en: "Animals and people" },
      intro: {
        fr: "Un chat, une vache et un oiseau ne se comptent pas de la même façon. Les gens non plus.",
        en: "A cat, a cow and a bird are not counted the same way. Neither are people.",
      },
    },
    {
      id: 4,
      title: { fr: "Bâtiments, étages, tasses", en: "Buildings, floors, cups" },
      intro: {
        fr: "De la rue à la table : les maisons, les voitures garées devant, puis le café et les œufs.",
        en: "From the street to the table: houses, the cars parked outside, then coffee and eggs.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "枚",
      chapter: 1,
      reading: "まい",
      exampleReading: "かみをいちまいください。",
      fr: {
        meaning: "pour les objets plats et fins",
        note: "Feuilles, billets, assiettes, chemises. La lecture ne change jamais : いちまい, にまい, さんまい.",
        example: ["紙を一枚ください。", "Une feuille de papier, s'il vous plaît."],
      },
      en: {
        meaning: "for thin, flat things",
        note: "Sheets, tickets, plates, shirts. The reading never changes: いちまい, にまい, さんまい.",
        example: ["紙を一枚ください。", "One sheet of paper, please."],
      },
    },
    {
      word: "冊",
      chapter: 1,
      reading: "さつ",
      exampleReading: "としょかんでほんをさんさつかりた。",
      fr: {
        meaning: "pour les livres, cahiers et magazines",
        note: "Tout ce qui est relié. Le son se redouble dans 一冊 (いっさつ), 八冊 (はっさつ) et 十冊 (じゅっさつ).",
        example: ["図書館で本を三冊借りた。", "J'ai emprunté trois livres à la bibliothèque."],
      },
      en: {
        meaning: "for books, notebooks and magazines",
        note: "Anything bound. The sound doubles in 一冊 (いっさつ), 八冊 (はっさつ) and 十冊 (じゅっさつ).",
        example: ["図書館で本を三冊借りた。", "I borrowed three books from the library."],
      },
    },
    {
      word: "着",
      chapter: 1,
      reading: "ちゃく",
      exampleReading: "あたらしいスーツをいっちゃくかった。",
      fr: {
        meaning: "pour les vêtements, surtout costumes, robes et manteaux",
        note: "一着 se lit いっちゃく. Le même mot sert à donner l'ordre d'arrivée d'une course : 一着, c'est aussi la première place.",
        example: ["新しいスーツを一着買った。", "J'ai acheté un nouveau costume."],
      },
      en: {
        meaning: "for clothes, especially suits, dresses and coats",
        note: "一着 is read いっちゃく. The same word gives the finishing order in a race: 一着 is also first place.",
        example: ["新しいスーツを一着買った。", "I bought a new suit."],
      },
    },
    {
      word: "通",
      chapter: 1,
      reading: "つう",
      exampleReading: "そぼからいっつうのてがみがとどいた。",
      fr: {
        meaning: "pour les lettres, e-mails et documents",
        note: "一通 se lit いっつう, avec un petit っ. Les e-mails se comptent comme les lettres.",
        example: ["祖母から一通の手紙が届いた。", "J'ai reçu une lettre de ma grand-mère."],
      },
      en: {
        meaning: "for letters, emails and documents",
        note: "一通 is read いっつう, with a small っ. Emails are counted just like letters.",
        example: ["祖母から一通の手紙が届いた。", "A letter came from my grandmother."],
      },
    },
    {
      word: "部",
      chapter: 1,
      reading: "ぶ",
      exampleReading: "このしょるいをじゅうぶコピーしてください。",
      fr: {
        meaning: "pour les exemplaires d'un document ou d'un journal",
        note: "On compte les exemplaires, pas les pages : un dossier de vingt feuilles reste 一部 (いちぶ). La lecture est régulière.",
        example: [
          "この書類を十部コピーしてください。",
          "Faites dix copies de ce document, s'il vous plaît.",
        ],
      },
      en: {
        meaning: "for copies of a document or newspaper",
        note: "It counts copies, not pages: a twenty-sheet handout is still 一部 (いちぶ). The reading is regular.",
        example: ["この書類を十部コピーしてください。", "Please make ten copies of this document."],
      },
    },
    {
      word: "畳",
      chapter: 1,
      reading: "じょう",
      exampleReading: "わたしのへやはろくじょうです。",
      fr: {
        meaning: "pour les tatamis, et donc la taille d'une pièce",
        note: "On donne la surface d'une pièce en tatamis, même quand le sol est en parquet. Seul, le kanji se lit たたみ ; après un nombre, じょう.",
        example: ["私の部屋は六畳です。", "Ma chambre fait six tatamis."],
      },
      en: {
        meaning: "for tatami mats, and so the size of a room",
        note: "Room sizes are given in tatami mats, even when the floor is wooden. On its own the kanji is read たたみ; after a number, じょう.",
        example: ["私の部屋は六畳です。", "My room is six tatami mats in size."],
      },
    },
    {
      word: "束",
      chapter: 1,
      reading: "たば",
      exampleReading: "はなをひとたばかってかえった。",
      fr: {
        meaning: "pour les bottes, bouquets et liasses",
        note: "Fleurs, légumes, billets de banque : ce qui est lié ensemble. Les premiers nombres prennent la lecture japonaise : 一束 (ひとたば), 二束 (ふたたば).",
        example: ["花を一束買って帰った。", "J'ai acheté un bouquet de fleurs en rentrant."],
      },
      en: {
        meaning: "for bunches, bundles and wads",
        note: "Flowers, vegetables, banknotes: things tied together. The first numbers take their native Japanese reading: 一束 (ひとたば), 二束 (ふたたば).",
        example: ["花を一束買って帰った。", "I bought a bunch of flowers on my way home."],
      },
    },
    {
      word: "本",
      chapter: 2,
      reading: "ほん",
      exampleReading: "れいぞうこにビールがろっぽんある。",
      fr: {
        meaning: "pour les objets longs : bouteilles, stylos, parapluies",
        note: "Le son change selon le nombre : 一本 (いっぽん), 三本 (さんぼん), 六本 (ろっぽん), 八本 (はっぽん), 十本 (じゅっぽん). Films et coups de fil se comptent aussi avec 本.",
        example: ["冷蔵庫にビールが六本ある。", "Il y a six bouteilles de bière au frigo."],
      },
      en: {
        meaning: "for long things: bottles, pens, umbrellas",
        note: "The sound shifts with the number: 一本 (いっぽん), 三本 (さんぼん), 六本 (ろっぽん), 八本 (はっぽん), 十本 (じゅっぽん). Films and phone calls are counted with 本 too.",
        example: ["冷蔵庫にビールが六本ある。", "There are six bottles of beer in the fridge."],
      },
    },
    {
      word: "膳",
      chapter: 2,
      reading: "ぜん",
      exampleReading: "はしをにぜんください。",
      fr: {
        meaning: "pour les paires de baguettes et les bols de riz",
        note: "一膳 (いちぜん), c'est une paire, donc deux baguettes. La lecture est régulière.",
        example: ["箸を二膳ください。", "Deux paires de baguettes, s'il vous plaît."],
      },
      en: {
        meaning: "for pairs of chopsticks and bowls of rice",
        note: "一膳 (いちぜん) is one pair, so two sticks. The reading is regular.",
        example: ["箸を二膳ください。", "Two pairs of chopsticks, please."],
      },
    },
    {
      word: "足",
      chapter: 2,
      reading: "そく",
      exampleReading: "げんかんにくつがいっそくある。",
      fr: {
        meaning: "pour les paires de chaussures et de chaussettes",
        note: "On compte la paire, pas chaque chaussure. 一足 se lit いっそく, et 三足 さんぞく (さんそく s'entend aussi).",
        example: ["玄関に靴が一足ある。", "Il y a une paire de chaussures dans l'entrée."],
      },
      en: {
        meaning: "for pairs of shoes and socks",
        note: "It counts the pair, not each shoe. 一足 is read いっそく, and 三足 さんぞく (さんそく is heard too).",
        example: ["玄関に靴が一足ある。", "There is a pair of shoes in the entryway."],
      },
    },
    {
      word: "輪",
      chapter: 2,
      reading: "りん",
      exampleReading: "かびんにバラをいちりんかざった。",
      fr: {
        meaning: "pour les fleurs, une par une",
        note: "一輪 (いちりん) désigne une seule fleur ; pour un bouquet, on dit 一束 (ひとたば). La lecture est régulière.",
        example: ["花瓶にバラを一輪飾った。", "J'ai mis une rose dans le vase."],
      },
      en: {
        meaning: "for single flowers",
        note: "一輪 (いちりん) is one single bloom; for a bunch, say 一束 (ひとたば). The reading is regular.",
        example: ["花瓶にバラを一輪飾った。", "I put a single rose in the vase."],
      },
    },
    {
      word: "筋",
      chapter: 2,
      reading: "すじ",
      exampleReading: "まどからひとすじのひかりがさしこんだ。",
      fr: {
        meaning: "pour les traits fins : rayon de lumière, filet de fumée, larme",
        note: "Surtout employé dans 一筋 (ひとすじ), avec la lecture japonaise du nombre. Le ton est plutôt littéraire.",
        example: ["窓から一筋の光が差し込んだ。", "Un rayon de lumière est entré par la fenêtre."],
      },
      en: {
        meaning: "for thin streaks: a ray of light, a wisp of smoke, a tear",
        note: "Mostly used in 一筋 (ひとすじ), with the native Japanese reading of the number. The tone is rather literary.",
        example: ["窓から一筋の光が差し込んだ。", "A ray of light came in through the window."],
      },
    },
    {
      word: "列",
      chapter: 2,
      reading: "れつ",
      exampleReading: "いちれつにならんでください。",
      fr: {
        meaning: "pour les files et les rangées",
        note: "一列 (いちれつ) s'entend dans les gares et les magasins, quand il faut faire la queue. La lecture est régulière.",
        example: ["一列に並んでください。", "Mettez-vous en file, s'il vous plaît."],
      },
      en: {
        meaning: "for lines and rows",
        note: "You hear 一列 (いちれつ) in stations and shops when people have to queue. The reading is regular.",
        example: ["一列に並んでください。", "Please line up in single file."],
      },
    },
    {
      word: "両",
      chapter: 2,
      reading: "りょう",
      exampleReading: "このでんしゃはじゅうりょうへんせいです。",
      fr: {
        meaning: "pour les voitures d'un train",
        note: "On compte chaque voiture, pas le train entier. La lecture est régulière : 一両 (いちりょう), 八両 (はちりょう).",
        example: ["この電車は十両編成です。", "Ce train a dix voitures."],
      },
      en: {
        meaning: "for train cars",
        note: "It counts each car, not the whole train. The reading is regular: 一両 (いちりょう), 八両 (はちりょう).",
        example: ["この電車は十両編成です。", "This train has ten cars."],
      },
    },
    {
      word: "隻",
      chapter: 2,
      reading: "せき",
      exampleReading: "みなとにふねがいっせきとまっている。",
      fr: {
        meaning: "pour les navires",
        note: "Pour les grands bateaux ; les petites embarcations se comptent plutôt avec 艘 (そう). 一隻 se lit いっせき.",
        example: ["港に船が一隻泊まっている。", "Un navire est amarré au port."],
      },
      en: {
        meaning: "for ships",
        note: "For large vessels; small boats are usually counted with 艘 (そう). 一隻 is read いっせき.",
        example: ["港に船が一隻泊まっている。", "There is a ship moored in the harbor."],
      },
    },
    {
      word: "匹",
      chapter: 3,
      reading: "ひき",
      exampleReading: "ねこをさんびきかっています。",
      fr: {
        meaning: "pour les petits animaux, les poissons et les insectes",
        note: "Le son change souvent : 一匹 (いっぴき), 三匹 (さんびき), 六匹 (ろっぴき), 八匹 (はっぴき), 十匹 (じゅっぴき).",
        example: ["猫を三匹飼っています。", "J'ai trois chats."],
      },
      en: {
        meaning: "for small animals, fish and insects",
        note: "The sound often shifts: 一匹 (いっぴき), 三匹 (さんびき), 六匹 (ろっぴき), 八匹 (はっぴき), 十匹 (じゅっぴき).",
        example: ["猫を三匹飼っています。", "I have three cats."],
      },
    },
    {
      word: "頭",
      chapter: 3,
      reading: "とう",
      exampleReading: "ぼくじょうにうしがはっとういる。",
      fr: {
        meaning: "pour les grands animaux",
        note: "Vaches, chevaux, éléphants, baleines. Le son se redouble dans 一頭 (いっとう), 八頭 (はっとう) et 十頭 (じゅっとう).",
        example: ["牧場に牛が八頭いる。", "Il y a huit vaches à la ferme."],
      },
      en: {
        meaning: "for large animals",
        note: "Cows, horses, elephants, whales. The sound doubles in 一頭 (いっとう), 八頭 (はっとう) and 十頭 (じゅっとう).",
        example: ["牧場に牛が八頭いる。", "There are eight cows on the farm."],
      },
    },
    {
      word: "羽",
      chapter: 3,
      reading: "わ",
      exampleReading: "にわでウサギをにわかっている。",
      fr: {
        meaning: "pour les oiseaux, et les lapins",
        note: "Les lapins se comptent traditionnellement comme les oiseaux, même si 匹 est aussi courant. 三羽 se lit さんわ ou さんば.",
        example: ["庭でウサギを二羽飼っている。", "J'élève deux lapins dans le jardin."],
      },
      en: {
        meaning: "for birds, and rabbits",
        note: "Rabbits are traditionally counted like birds, though 匹 is common too. 三羽 is read さんわ or さんば.",
        example: ["庭でウサギを二羽飼っている。", "I keep two rabbits in the garden."],
      },
    },
    {
      word: "尾",
      chapter: 3,
      reading: "び",
      exampleReading: "いちばでたいをいちびかった。",
      fr: {
        meaning: "pour les poissons, surtout chez le poissonnier",
        note: "Le kanji veut dire « queue ». Dans la conversation, on compte plutôt les poissons avec 匹 ; 一尾 se lit いちび.",
        example: ["市場で鯛を一尾買った。", "J'ai acheté une daurade au marché."],
      },
      en: {
        meaning: "for fish, especially at the fishmonger's",
        note: "The kanji means “tail”. In conversation, fish are more often counted with 匹; 一尾 is read いちび.",
        example: ["市場で鯛を一尾買った。", "I bought a sea bream at the market."],
      },
    },
    {
      word: "人",
      chapter: 3,
      reading: "にん",
      exampleReading: "こどもがふたりいます。",
      fr: {
        meaning: "pour les personnes",
        note: "Les deux premiers sont irréguliers : 一人 (ひとり) et 二人 (ふたり). Ensuite vient にん : 三人 (さんにん), 四人 (よにん).",
        example: ["子どもが二人います。", "J'ai deux enfants."],
      },
      en: {
        meaning: "for people",
        note: "The first two are irregular: 一人 (ひとり) and 二人 (ふたり). After that comes にん: 三人 (さんにん), 四人 (よにん).",
        example: ["子どもが二人います。", "I have two children."],
      },
    },
    {
      word: "名",
      chapter: 3,
      reading: "めい",
      exampleReading: "かいぎにはごめいがさんかした。",
      fr: {
        meaning: "pour les personnes, en style soigné",
        note: "Plus formel que 人 : on l'entend au restaurant (二名様, にめいさま) et on le lit dans les annonces. La lecture est régulière.",
        example: ["会議には五名が参加した。", "Cinq personnes ont participé à la réunion."],
      },
      en: {
        meaning: "for people, in formal style",
        note: "More formal than 人: you hear it in restaurants (二名様, にめいさま) and read it in notices. The reading is regular.",
        example: ["会議には五名が参加した。", "Five people attended the meeting."],
      },
    },
    {
      word: "組",
      chapter: 3,
      reading: "くみ",
      exampleReading: "ひとくみのふうふがみせにはいってきた。",
      fr: {
        meaning: "pour les couples, les groupes et les jeux d'objets",
        note: "一組 se lit ひとくみ et 二組 ふたくみ. À l'école, 一組 se lit いちくみ : c'est alors le nom d'une classe.",
        example: ["一組の夫婦が店に入ってきた。", "Un couple marié est entré dans le magasin."],
      },
      en: {
        meaning: "for couples, groups and sets",
        note: "一組 is read ひとくみ and 二組 ふたくみ. At school, 一組 is read いちくみ: there it is the name of a class.",
        example: ["一組の夫婦が店に入ってきた。", "A married couple came into the shop."],
      },
    },
    {
      word: "人前",
      chapter: 3,
      reading: "にんまえ",
      exampleReading: "すしをににんまえたのんだ。",
      fr: {
        meaning: "pour les parts, au restaurant ou en cuisine",
        note: "Ici, le nombre reste régulier : 一人前 (いちにんまえ), 二人前 (ににんまえ), et non ひとり ou ふたり. 一人前 se dit aussi de quelqu'un qui maîtrise son métier.",
        example: ["寿司を二人前頼んだ。", "J'ai commandé des sushis pour deux."],
      },
      en: {
        meaning: "for portions of food",
        note: "Here the number stays regular: 一人前 (いちにんまえ), 二人前 (ににんまえ), not ひとり or ふたり. 一人前 also describes someone who has mastered their trade.",
        example: ["寿司を二人前頼んだ。", "I ordered sushi for two."],
      },
    },
    {
      word: "軒",
      chapter: 4,
      reading: "けん",
      exampleReading: "このとおりにはパンやがさんげんある。",
      fr: {
        meaning: "pour les maisons et les boutiques",
        note: "一軒 se lit いっけん et 三軒 さんげん. Aller boire un verre dans un deuxième bar, c'est passer au 二軒目 (にけんめ).",
        example: ["この通りにはパン屋が三軒ある。", "Il y a trois boulangeries dans cette rue."],
      },
      en: {
        meaning: "for houses and shops",
        note: "一軒 is read いっけん and 三軒 さんげん. Moving on to a second bar for the evening is going to the 二軒目 (にけんめ).",
        example: ["この通りにはパン屋が三軒ある。", "There are three bakeries on this street."],
      },
    },
    {
      word: "階",
      chapter: 4,
      reading: "かい",
      exampleReading: "ほんやはさんがいにあります。",
      fr: {
        meaning: "pour les étages",
        note: "一階 (いっかい) est le rez-de-chaussée, donc 二階 (にかい) est le premier étage français. 三階 se lit traditionnellement さんがい, mais さんかい s'entend aussi.",
        example: ["本屋は三階にあります。", "La librairie est au deuxième étage."],
      },
      en: {
        meaning: "for floors of a building",
        note: "一階 (いっかい) is the ground floor, as in American counting. 三階 is traditionally read さんがい, but さんかい is heard too.",
        example: ["本屋は三階にあります。", "The bookstore is on the third floor."],
      },
    },
    {
      word: "棟",
      chapter: 4,
      reading: "とう",
      exampleReading: "えきまえにマンションがいっとうたった。",
      fr: {
        meaning: "pour les bâtiments entiers, surtout les immeubles",
        note: "On compte l'immeuble, pas les logements. 一棟 se lit いっとう ; la lecture むね existe aussi, surtout pour les maisons.",
        example: ["駅前にマンションが一棟建った。", "Un immeuble a été construit devant la gare."],
      },
      en: {
        meaning: "for whole buildings, especially large ones",
        note: "It counts the building, not the homes inside. 一棟 is read いっとう; the reading むね also exists, especially for houses.",
        example: [
          "駅前にマンションが一棟建った。",
          "An apartment building went up in front of the station.",
        ],
      },
    },
    {
      word: "基",
      chapter: 4,
      reading: "き",
      exampleReading: "おかのうえにふうしゃがさんきならんでいる。",
      fr: {
        meaning: "pour les grandes structures fixées au sol",
        note: "Tours, pylônes, éoliennes, lanternes de pierre, et même les ascenseurs. 一基 se lit いっき.",
        example: [
          "丘の上に風車が三基並んでいる。",
          "Trois éoliennes se dressent côte à côte sur la colline.",
        ],
      },
      en: {
        meaning: "for large structures fixed in place",
        note: "Towers, pylons, wind turbines, stone lanterns, and even elevators. 一基 is read いっき.",
        example: [
          "丘の上に風車が三基並んでいる。",
          "Three wind turbines stand in a row on the hill.",
        ],
      },
    },
    {
      word: "台",
      chapter: 4,
      reading: "だい",
      exampleReading: "いえのまえにくるまがいちだいとまっている。",
      fr: {
        meaning: "pour les voitures et les machines",
        note: "Voitures, vélos, ordinateurs, téléviseurs. La lecture ne change jamais : いちだい, にだい, さんだい.",
        example: ["家の前に車が一台止まっている。", "Une voiture est garée devant la maison."],
      },
      en: {
        meaning: "for vehicles and machines",
        note: "Cars, bicycles, computers, televisions. The reading never changes: いちだい, にだい, さんだい.",
        example: ["家の前に車が一台止まっている。", "There is a car parked in front of the house."],
      },
    },
    {
      word: "杯",
      chapter: 4,
      reading: "はい",
      exampleReading: "コーヒーをいっぱいのみませんか。",
      fr: {
        meaning: "pour les tasses, verres et bols pleins",
        note: "Le son change : 一杯 (いっぱい), 三杯 (さんばい), 六杯 (ろっぱい), 八杯 (はっぱい), 十杯 (じゅっぱい). いっぱい veut aussi dire « plein, beaucoup ».",
        example: ["コーヒーを一杯飲みませんか。", "Et si on prenait un café ?"],
      },
      en: {
        meaning: "for cupfuls, glassfuls and bowlfuls",
        note: "The sound shifts: 一杯 (いっぱい), 三杯 (さんばい), 六杯 (ろっぱい), 八杯 (はっぱい), 十杯 (じゅっぱい). いっぱい also means “full, a lot”.",
        example: ["コーヒーを一杯飲みませんか。", "Would you like to have a cup of coffee?"],
      },
    },
    {
      word: "個",
      chapter: 4,
      reading: "こ",
      exampleReading: "たまごをろっこつかいます。",
      fr: {
        meaning: "pour les petits objets",
        note: "Œufs, pommes, gâteaux : le compteur passe-partout des petites choses. Le son se redouble dans 一個 (いっこ), 六個 (ろっこ), 八個 (はっこ) et 十個 (じゅっこ).",
        example: ["卵を六個使います。", "On utilise six œufs."],
      },
      en: {
        meaning: "for small objects",
        note: "Eggs, apples, cakes: the all-purpose counter for small things. The sound doubles in 一個 (いっこ), 六個 (ろっこ), 八個 (はっこ) and 十個 (じゅっこ).",
        example: ["卵を六個使います。", "You use six eggs."],
      },
    },
  ],
};
