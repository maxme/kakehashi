import type { Theme } from "./types";

export const theme: Theme = {
  slug: "restaurant",
  heading: "レストラン",
  title: { fr: "Au restaurant", en: "At the restaurant" },
  description: { fr: "Entrer, commander, goûter, payer.", en: "Get seated, order, taste, pay." },
  intro: {
    fr: "Poussez la porte, prenez place et suivez le repas, du premier « bienvenue » jusqu'à l'addition.",
    en: "Step inside, take a seat and follow the meal, from the first “welcome” to the bill.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Entrer et commander", en: "Arriving and ordering" },
      intro: {
        fr: "De la porte à la commande : ce qu'on vous dit, et ce que vous pouvez répondre.",
        en: "From the door to your order: what you'll hear, and what you can say back.",
      },
    },
    {
      id: 2,
      title: { fr: "Goûts et textures", en: "Tastes and textures" },
      intro: {
        fr: "Sucré, piquant, tendre ou croquant : dire ce qu'on a dans l'assiette.",
        en: "Sweet, spicy, tender or chewy: how to describe what's on your plate.",
      },
    },
    {
      id: 3,
      title: { fr: "À table", en: "At the table" },
      intro: {
        fr: "Les formules du repas et ce qu'on demande en cours de route.",
        en: "The set phrases of a meal, and the things you ask for along the way.",
      },
    },
    {
      id: 4,
      title: { fr: "Payer", en: "Paying" },
      intro: {
        fr: "Demander l'addition, la partager, repartir avec un reçu.",
        en: "Ask for the bill, split it, and leave with a receipt.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "いらっしゃいませ",
      reading: "いらっしゃいませ",
      exampleReading: "いらっしゃいませ。おすきなせきへどうぞ。",
      chapter: 1,
      fr: {
        meaning: "bienvenue (au client)",
        note: "Formule du personnel quand un client entre. On n'a pas à y répondre : un petit signe de tête suffit.",
        example: [
          "いらっしゃいませ。お好きな席へどうぞ。",
          "Bienvenue. Installez-vous où vous voulez.",
        ],
      },
      en: {
        meaning: "welcome (to a customer)",
        note: "What staff say when a customer walks in. No reply is expected; a small nod is enough.",
        example: [
          "いらっしゃいませ。お好きな席へどうぞ。",
          "Welcome. Please sit wherever you like.",
        ],
      },
    },
    {
      word: "何名様",
      reading: "なんめいさま",
      exampleReading: "いらっしゃいませ。なんめいさまですか？",
      chapter: 1,
      fr: {
        meaning: "combien de personnes",
        note: "Question polie du personnel à l'entrée. On répond simplement 「一人です」, « une personne », ou 「二人です」, « deux personnes ».",
        example: ["いらっしゃいませ。何名様ですか？", "Bienvenue. Vous êtes combien ?"],
      },
      en: {
        meaning: "how many people",
        note: "The polite question staff ask at the door. Just answer 「一人です」 (one person) or 「二人です」 (two people).",
        example: ["いらっしゃいませ。何名様ですか？", "Welcome. How many are you?"],
      },
    },
    {
      word: "予約",
      reading: "よやく",
      exampleReading: "しちじにふたりでよやくしたいんですが。",
      chapter: 1,
      fr: {
        meaning: "réservation",
        note: "Avec する, donne le verbe « réserver ». Sert aussi pour un hôtel ou un rendez-vous chez le médecin.",
        example: [
          "七時に二人で予約したいんですが。",
          "Je voudrais réserver pour deux personnes à sept heures.",
        ],
      },
      en: {
        meaning: "reservation, booking",
        note: "Add する to get the verb “to book”. Also used for hotels and doctor's appointments.",
        example: ["七時に二人で予約したいんですが。", "I'd like to book a table for two at seven."],
      },
    },
    {
      word: "満席",
      reading: "まんせき",
      exampleReading: "すみません、ただいままんせきです。",
      chapter: 1,
      fr: {
        meaning: "complet, plus de place",
        note: "Se dit d'une salle dont toutes les places sont prises : restaurant, avion, cinéma.",
        example: ["すみません、ただいま満席です。", "Désolé, nous sommes complets pour le moment."],
      },
      en: {
        meaning: "full, no seats left",
        note: "Said when every seat is taken, in a restaurant, on a plane or at the cinema.",
        example: ["すみません、ただいま満席です。", "I'm sorry, we're full at the moment."],
      },
    },
    {
      word: "すみません",
      reading: "すみません",
      exampleReading: "すみません、おみずをください。",
      chapter: 1,
      fr: {
        meaning: "excusez-moi, s'il vous plaît",
        note: "Pour appeler le personnel, on le dit à voix haute depuis sa table : ce n'est pas impoli. Sert aussi à s'excuser.",
        example: ["すみません、お水をください。", "Excusez-moi, de l'eau, s'il vous plaît."],
      },
      en: {
        meaning: "excuse me",
        note: "Call it out from your table to get the staff's attention; this isn't rude. It is also used to apologize.",
        example: ["すみません、お水をください。", "Excuse me, could I have some water?"],
      },
    },
    {
      word: "メニュー",
      reading: "めにゅー",
      exampleReading: "えいごのメニューはありますか？",
      chapter: 1,
      fr: {
        meaning: "carte, menu",
        note: "Désigne la carte, pas une formule à prix fixe : pour un plat servi avec ses accompagnements, on dit 定食 ou セット.",
        example: ["英語のメニューはありますか？", "Vous avez une carte en anglais ?"],
      },
      en: {
        meaning: "menu",
        note: "The list of dishes, on paper or on a screen. A meal served with its sides is called 定食 or セット.",
        example: ["英語のメニューはありますか？", "Do you have an English menu?"],
      },
    },
    {
      word: "おすすめ",
      reading: "おすすめ",
      exampleReading: "きょうのおすすめはなんですか？",
      chapter: 1,
      fr: {
        meaning: "recommandation, suggestion",
        note: "Le mot à connaître quand on ne sait pas quoi choisir. On le voit aussi sur les cartes, à côté des plats mis en avant.",
        example: ["今日のおすすめは何ですか？", "Qu'est-ce que vous conseillez aujourd'hui ?"],
      },
      en: {
        meaning: "recommendation",
        note: "The word to know when you can't decide. You also see it on menus, next to featured dishes.",
        example: ["今日のおすすめは何ですか？", "What do you recommend today?"],
      },
    },
    {
      word: "注文",
      reading: "ちゅうもん",
      exampleReading: "ちゅうもんをおねがいします。",
      chapter: 1,
      fr: {
        meaning: "commande",
        note: "Avec する, donne le verbe « commander ». Le personnel dit poliment ご注文.",
        example: ["注文をお願いします。", "Nous aimerions commander, s'il vous plaît."],
      },
      en: {
        meaning: "order",
        note: "Add する to get the verb “to order”. Staff use the polite form ご注文.",
        example: ["注文をお願いします。", "We'd like to order, please."],
      },
    },
    {
      word: "甘い",
      reading: "あまい",
      exampleReading: "このケーキはちょっとあますぎる。",
      chapter: 2,
      fr: {
        meaning: "sucré",
        note: "Se dit aussi d'une personne trop indulgente, ou d'un jugement naïf.",
        example: ["このケーキはちょっと甘すぎる。", "Ce gâteau est un peu trop sucré."],
      },
      en: {
        meaning: "sweet",
        note: "Also describes someone too lenient, or thinking that is naive.",
        example: ["このケーキはちょっと甘すぎる。", "This cake is a bit too sweet."],
      },
    },
    {
      word: "辛い",
      reading: "からい",
      exampleReading: "からいものはだいじょうぶですか？",
      chapter: 2,
      fr: {
        meaning: "piquant, épicé",
        note: "Le même mot écrit se lit aussi つらい, « pénible, dur » : c'est le contexte qui tranche.",
        example: ["辛いものは大丈夫ですか？", "Vous supportez les plats épicés ?"],
      },
      en: {
        meaning: "spicy, hot",
        note: "The same written word can also be read つらい, “painful, tough”; context tells you which.",
        example: ["辛いものは大丈夫ですか？", "Are you OK with spicy food?"],
      },
    },
    {
      word: "しょっぱい",
      reading: "しょっぱい",
      exampleReading: "このスープ、すこししょっぱいね。",
      chapter: 2,
      fr: {
        meaning: "salé",
        note: "Mot de tous les jours, souvent pour dire que c'est trop salé. L'autre mot courant est 塩辛い.",
        example: ["このスープ、少ししょっぱいね。", "Elle est un peu salée, cette soupe."],
      },
      en: {
        meaning: "salty",
        note: "An everyday word, often implying too salty. The other common word is 塩辛い.",
        example: ["このスープ、少ししょっぱいね。", "This soup is a little salty, isn't it?"],
      },
    },
    {
      word: "酸っぱい",
      reading: "すっぱい",
      exampleReading: "このレモンはとてもすっぱい。",
      chapter: 2,
      fr: {
        meaning: "acide",
        note: "Pour le citron, le vinaigre ou les prunes salées 梅干し.",
        example: ["このレモンはとても酸っぱい。", "Ce citron est très acide."],
      },
      en: {
        meaning: "sour",
        note: "For lemons, vinegar or the pickled plums called 梅干し.",
        example: ["このレモンはとても酸っぱい。", "This lemon is really sour."],
      },
    },
    {
      word: "苦い",
      reading: "にがい",
      exampleReading: "コーヒーはにがいから、さとうをいれます。",
      chapter: 2,
      fr: {
        meaning: "amer",
        note: "Se dit aussi au figuré : 苦い経験 est une expérience amère.",
        example: [
          "コーヒーは苦いから、砂糖を入れます。",
          "Le café, c'est amer, alors j'y mets du sucre.",
        ],
      },
      en: {
        meaning: "bitter",
        note: "Also used figuratively: 苦い経験 is a bitter experience.",
        example: [
          "コーヒーは苦いから、砂糖を入れます。",
          "Coffee is bitter, so I put sugar in it.",
        ],
      },
    },
    {
      word: "あっさり",
      reading: "あっさり",
      exampleReading: "きょうはあっさりしたものがたべたい。",
      chapter: 2,
      fr: {
        meaning: "léger, peu gras",
        note: "Plutôt un compliment : le goût est simple et ne pèse pas. Le contraire est こってり, riche et gras.",
        example: [
          "今日はあっさりしたものが食べたい。",
          "Aujourd'hui, j'ai envie de quelque chose de léger.",
        ],
      },
      en: {
        meaning: "light, not greasy",
        note: "Usually praise: the taste is simple and not heavy. The opposite is こってり, rich and fatty.",
        example: [
          "今日はあっさりしたものが食べたい。",
          "I feel like eating something light today.",
        ],
      },
    },
    {
      word: "柔らかい",
      reading: "やわらかい",
      exampleReading: "このおにく、すごくやわらかい！",
      chapter: 2,
      fr: {
        meaning: "tendre, moelleux",
        note: "Un compliment très courant pour la viande ou le pain. Le contraire est 硬い, « dur ».",
        example: ["このお肉、すごく柔らかい！", "Cette viande est super tendre !"],
      },
      en: {
        meaning: "soft, tender",
        note: "Very common praise for meat or bread. The opposite is 硬い, “hard, tough”.",
        example: ["このお肉、すごく柔らかい！", "This meat is so tender!"],
      },
    },
    {
      word: "歯ごたえがある",
      reading: "はごたえがある",
      exampleReading: "このたこははごたえがあって、おいしい。",
      chapter: 2,
      fr: {
        meaning: "ferme sous la dent",
        note: "Se dit d'un aliment agréable à mâcher ou à croquer. 歯 veut dire « dent ».",
        example: [
          "このたこは歯ごたえがあって、おいしい。",
          "Ce poulpe est bien ferme sous la dent, c'est bon.",
        ],
      },
      en: {
        meaning: "firm, with some bite",
        note: "Said of food that is satisfying to chew or crunch. 歯 means “tooth”.",
        example: [
          "このたこは歯ごたえがあって、おいしい。",
          "This octopus has a nice bite to it. It's delicious.",
        ],
      },
    },
    {
      word: "いただきます",
      reading: "いただきます",
      exampleReading: "おいしそう！いただきます。",
      chapter: 3,
      fr: {
        meaning: "formule avant de manger",
        note: "Se dit juste avant de commencer, même seul, souvent les mains jointes. « Bon appétit » s'adresse aux autres ; ici, on remercie pour le repas.",
        example: ["おいしそう！いただきます。", "Ça a l'air bon ! Itadakimasu."],
      },
      en: {
        meaning: "said before eating",
        note: "Said just before starting, even alone, often with hands together. It expresses thanks for the meal.",
        example: ["おいしそう！いただきます。", "That looks good! Itadakimasu."],
      },
    },
    {
      word: "おしぼり",
      reading: "おしぼり",
      exampleReading: "おしぼりでてをふいてからたべます。",
      chapter: 3,
      fr: {
        meaning: "serviette humide pour les mains",
        note: "Apportée en début de repas, chaude ou froide. Elle sert surtout aux mains ; s'essuyer le visage avec peut être mal vu.",
        example: [
          "おしぼりで手を拭いてから食べます。",
          "Je m'essuie les mains avec la serviette avant de manger.",
        ],
      },
      en: {
        meaning: "wet hand towel",
        note: "Brought at the start of the meal, hot or cold. It is mainly for your hands; wiping your face with it may be frowned upon.",
        example: [
          "おしぼりで手を拭いてから食べます。",
          "I wipe my hands with the wet towel before eating.",
        ],
      },
    },
    {
      word: "お冷や",
      reading: "おひや",
      exampleReading: "すみません、おひやをふたつください。",
      chapter: 3,
      fr: {
        meaning: "eau fraîche",
        note: "Désigne l'eau froide à boire ; au restaurant, le verre est en général gratuit. Dire お水 convient tout aussi bien.",
        example: [
          "すみません、お冷やを二つください。",
          "Excusez-moi, deux verres d'eau, s'il vous plaît.",
        ],
      },
      en: {
        meaning: "cold drinking water",
        note: "Means cold drinking water; in restaurants, a glass is usually free. Saying お水 works just as well.",
        example: ["すみません、お冷やを二つください。", "Excuse me, two glasses of water, please."],
      },
    },
    {
      word: "取り皿",
      reading: "とりざら",
      exampleReading: "とりざらをさんまいもらえますか？",
      chapter: 3,
      fr: {
        meaning: "petite assiette individuelle",
        note: "Chacun y met sa part quand on partage les plats. À demander si la table n'en a pas assez.",
        example: ["取り皿を三枚もらえますか？", "On pourrait avoir trois petites assiettes ?"],
      },
      en: {
        meaning: "small plate for sharing",
        note: "Everyone puts their share on one when dishes are shared. Ask for more if your table runs short.",
        example: ["取り皿を三枚もらえますか？", "Could we have three small plates?"],
      },
    },
    {
      word: "大盛り",
      reading: "おおもり",
      exampleReading: "ラーメンのおおもりをひとつおねがいします。",
      chapter: 3,
      fr: {
        meaning: "grande portion",
        note: "Pour les nouilles, le riz ou le curry. La portion normale se dit 並 ou 普通.",
        example: [
          "ラーメンの大盛りを一つお願いします。",
          "Un ramen en grande portion, s'il vous plaît.",
        ],
      },
      en: {
        meaning: "large portion",
        note: "For noodles, rice or curry. The regular size is called 並 or 普通.",
        example: ["ラーメンの大盛りを一つお願いします。", "One large ramen, please."],
      },
    },
    {
      word: "おかわり",
      reading: "おかわり",
      exampleReading: "ごはんのおかわりはいかがですか？",
      chapter: 3,
      fr: {
        meaning: "se resservir, une autre portion",
        note: "La même chose une deuxième fois : riz, soupe, café. 「おかわり自由」 signifie qu'on peut se resservir à volonté.",
        example: ["ご飯のおかわりはいかがですか？", "Voulez-vous encore du riz ?"],
      },
      en: {
        meaning: "refill, second helping",
        note: "More of the same: rice, soup, coffee. 「おかわり自由」 means free refills.",
        example: ["ご飯のおかわりはいかがですか？", "Would you like some more rice?"],
      },
    },
    {
      word: "ごちそうさま",
      reading: "ごちそうさま",
      exampleReading: "ごちそうさまでした。とてもおいしかったです。",
      chapter: 3,
      fr: {
        meaning: "merci pour ce repas",
        note: "Se dit à la fin du repas, et au personnel en partant. Plus poli avec でした. Se dit aussi à la personne qui invite.",
        example: [
          "ごちそうさまでした。とてもおいしかったです。",
          "Merci pour ce repas. C'était très bon.",
        ],
      },
      en: {
        meaning: "thank you for the meal",
        note: "Said when you finish eating, and to the staff as you leave. Adding でした makes it more polite. Also said to whoever treated you.",
        example: [
          "ごちそうさまでした。とてもおいしかったです。",
          "Thank you for the meal. It was delicious.",
        ],
      },
    },
    {
      word: "お会計",
      reading: "おかいけい",
      exampleReading: "おかいけいをおねがいします。",
      chapter: 4,
      fr: {
        meaning: "addition, règlement",
        note: "La façon sûre de demander l'addition. Dans beaucoup de restaurants, on paie à la caisse, près de la sortie.",
        example: ["お会計をお願いします。", "L'addition, s'il vous plaît."],
      },
      en: {
        meaning: "bill, check",
        note: "The safe way to ask for the bill. In many restaurants you pay at the register near the exit.",
        example: ["お会計をお願いします。", "Could we have the bill, please?"],
      },
    },
    {
      word: "割り勘",
      reading: "わりかん",
      exampleReading: "きょうはわりかんにしよう。",
      chapter: 4,
      fr: {
        meaning: "partage de l'addition",
        note: "On divise le total, souvent à parts égales. Courant entre amis ou collègues.",
        example: ["今日は割り勘にしよう。", "Aujourd'hui, on partage l'addition."],
      },
      en: {
        meaning: "splitting the bill",
        note: "The total is divided up, often equally. Common among friends or coworkers.",
        example: ["今日は割り勘にしよう。", "Let's split the bill today."],
      },
    },
    {
      word: "別々",
      reading: "べつべつ",
      exampleReading: "おかいけいはべつべつでおねがいします。",
      chapter: 4,
      fr: {
        meaning: "séparément",
        note: "Chacun paie ce qu'il a pris. Pour payer ensemble, on dit 一緒で.",
        example: ["お会計は別々でお願いします。", "On paie séparément, s'il vous plaît."],
      },
      en: {
        meaning: "separately",
        note: "Everyone pays for what they had. To pay together, say 一緒で.",
        example: ["お会計は別々でお願いします。", "Separate bills, please."],
      },
    },
    {
      word: "カード払い",
      reading: "かーどばらい",
      exampleReading: "カードばらいはできますか？",
      chapter: 4,
      fr: {
        meaning: "paiement par carte",
        note: "Question utile avant de s'asseoir : certains petits restaurants n'acceptent que les espèces.",
        example: ["カード払いはできますか？", "On peut payer par carte ?"],
      },
      en: {
        meaning: "paying by card",
        note: "Worth asking before you sit down: some small restaurants only take cash.",
        example: ["カード払いはできますか？", "Can I pay by card?"],
      },
    },
    {
      word: "現金",
      reading: "げんきん",
      exampleReading: "すみません、おしはらいはげんきんのみです。",
      chapter: 4,
      fr: {
        meaning: "argent liquide, espèces",
        note: "「現金のみ」, sur une affiche, veut dire « espèces uniquement ».",
        example: [
          "すみません、お支払いは現金のみです。",
          "Désolé, nous n'acceptons que les espèces.",
        ],
      },
      en: {
        meaning: "cash",
        note: "「現金のみ」 on a sign means “cash only”.",
        example: ["すみません、お支払いは現金のみです。", "I'm sorry, we only take cash."],
      },
    },
    {
      word: "お釣り",
      reading: "おつり",
      exampleReading: "はい、さんびゃくえんのおつりです。",
      chapter: 4,
      fr: {
        meaning: "monnaie rendue",
        note: "L'argent qu'on vous rend. Les pièces en général se disent 小銭. Le pourboire n'est pas d'usage : on garde sa monnaie.",
        example: ["はい、三百円のお釣りです。", "Voilà, trois cents yens de monnaie."],
      },
      en: {
        meaning: "change",
        note: "The money you get back. Coins in general are 小銭. Tipping isn't customary, so keep your change.",
        example: ["はい、三百円のお釣りです。", "Here you are, 300 yen change."],
      },
    },
    {
      word: "領収書",
      reading: "りょうしゅうしょ",
      exampleReading: "りょうしゅうしょをもらえますか？",
      chapter: 4,
      fr: {
        meaning: "reçu, justificatif de paiement",
        note: "À demander pour une note de frais. Le simple ticket de caisse s'appelle レシート.",
        example: ["領収書をもらえますか？", "Je peux avoir un reçu ?"],
      },
      en: {
        meaning: "official receipt",
        note: "Ask for one if you need to claim expenses. An ordinary till receipt is called レシート.",
        example: ["領収書をもらえますか？", "Could I have a receipt?"],
      },
    },
  ],
};
