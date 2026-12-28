import type { Theme } from "./types";

export const theme: Theme = {
  slug: "travel",
  heading: "旅行",
  title: {
    fr: "En voyage",
    en: "Travelling",
  },
  description: {
    fr: "Gare, hôtel, demander son chemin, urgences.",
    en: "Stations, hotels, asking the way, emergencies.",
  },
  intro: {
    fr: "Du premier billet de train au dernier matin d'hôtel, les mots qui accompagnent un voyage au Japon, y compris ceux qu'on espère ne jamais avoir à dire.",
    en: "From the first train ticket to the last morning at the hotel, the words that go with a trip to Japan, including those you hope you'll never have to say.",
  },
  chapters: [
    {
      id: 1,
      title: {
        fr: "Transports",
        en: "Getting around",
      },
      intro: {
        fr: "Acheter un billet, trouver son train et ne pas rater le dernier.",
        en: "Buying a ticket, finding your train and not missing the last one.",
      },
    },
    {
      id: 2,
      title: {
        fr: "Hôtel",
        en: "Hotel",
      },
      intro: {
        fr: "De la réservation au départ, les mots de l'accueil et de la chambre.",
        en: "From booking to check-out, the words of the front desk and the room.",
      },
    },
    {
      id: 3,
      title: {
        fr: "Demander son chemin",
        en: "Asking the way",
      },
      intro: {
        fr: "Poser la question, puis comprendre la réponse.",
        en: "Asking the question, then understanding the answer.",
      },
    },
    {
      id: 4,
      title: {
        fr: "Urgences",
        en: "Emergencies",
      },
      intro: {
        fr: "À lire avant d'en avoir besoin : appeler à l'aide, se soigner, signaler une perte.",
        en: "Best read before you need them: calling for help, getting treated, reporting a loss.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "駅",
      reading: "えき",
      exampleReading: "えきのまえであいましょう。",
      chapter: 1,
      fr: {
        meaning: "gare, station",
        note: "Le même mot sert pour le train et pour le métro. Le nom vient avant : 東京駅, la gare de Tokyo.",
        example: ["駅の前で会いましょう。", "Retrouvons-nous devant la gare."],
      },
      en: {
        meaning: "station",
        note: "The same word covers trains and the subway. The name comes first: 東京駅, Tokyo Station.",
        example: ["駅の前で会いましょう。", "Let's meet in front of the station."],
      },
    },
    {
      word: "切符",
      reading: "きっぷ",
      exampleReading: "きょうとまでのきっぷをにまいください。",
      chapter: 1,
      fr: {
        meaning: "billet, ticket de transport",
        note: "Se dit surtout pour le train et le métro. Pour un concert ou un musée, on dit plutôt チケット.",
        example: ["京都までの切符を二枚ください。", "Deux billets pour Kyoto, s'il vous plaît."],
      },
      en: {
        meaning: "ticket (for transport)",
        note: "Mostly used for trains and the subway. For a concert or a museum, チケット is more usual.",
        example: ["京都までの切符を二枚ください。", "Two tickets to Kyoto, please."],
      },
    },
    {
      word: "改札",
      reading: "かいさつ",
      exampleReading: "かいさつをでたところでまっています。",
      chapter: 1,
      fr: {
        meaning: "portillons de la gare",
        note: "L'endroit où l'on passe son billet ou sa carte. C'est aussi un point de rendez-vous classique.",
        example: ["改札を出たところで待っています。", "Je t'attends juste après les portillons."],
      },
      en: {
        meaning: "ticket gates",
        note: "Where you insert your ticket or tap your card. It is also a classic place to meet up.",
        example: ["改札を出たところで待っています。", "I'm waiting just outside the ticket gates."],
      },
    },
    {
      word: "乗り換え",
      reading: "のりかえ",
      exampleReading: "つぎのえきでのりかえです。",
      chapter: 1,
      fr: {
        meaning: "correspondance, changement",
        note: "Pour passer d'un train, d'un métro ou d'un bus à un autre. Le verbe est 乗り換える.",
        example: ["次の駅で乗り換えです。", "On change à la prochaine station."],
      },
      en: {
        meaning: "transfer, change",
        note: "For switching from one train, subway or bus to another. The verb is 乗り換える.",
        example: ["次の駅で乗り換えです。", "We change at the next station."],
      },
    },
    {
      word: "時刻表",
      reading: "じこくひょう",
      exampleReading: "じこくひょうをみたら、つぎのバスはいちじかんごだった。",
      chapter: 1,
      fr: {
        meaning: "horaires, tableau horaire",
        note: "Le tableau des heures de départ et d'arrivée, ou le livret qui les réunit. Pour un emploi du temps scolaire, on dit 時間割.",
        example: [
          "時刻表を見たら、次のバスは一時間後だった。",
          "J'ai regardé les horaires : le prochain bus était une heure plus tard.",
        ],
      },
      en: {
        meaning: "timetable",
        note: "The table of departure and arrival times, or a booklet that collects them. A school timetable is 時間割 instead.",
        example: [
          "時刻表を見たら、次のバスは一時間後だった。",
          "I checked the timetable, and the next bus was an hour away.",
        ],
      },
    },
    {
      word: "指定席",
      reading: "していせき",
      exampleReading: "していせきはぜんぶうまっていました。",
      chapter: 1,
      fr: {
        meaning: "place réservée",
        note: "Une place numérotée qui vous est gardée. Le contraire est 自由席, la place non réservée.",
        example: ["指定席は全部埋まっていました。", "Toutes les places réservées étaient prises."],
      },
      en: {
        meaning: "reserved seat",
        note: "A numbered seat kept for you. The opposite is 自由席, an unreserved seat.",
        example: ["指定席は全部埋まっていました。", "All the reserved seats were taken."],
      },
    },
    {
      word: "片道",
      reading: "かたみち",
      exampleReading: "かたみちですか、おうふくですか。",
      chapter: 1,
      fr: {
        meaning: "aller simple",
        note: "S'oppose à 往復, l'aller-retour. La question revient souvent au guichet.",
        example: ["片道ですか、往復ですか。", "Un aller simple ou un aller-retour ?"],
      },
      en: {
        meaning: "one way",
        note: "The opposite of 往復, a round trip. You will often hear the question at the ticket counter.",
        example: ["片道ですか、往復ですか。", "One way or round trip?"],
      },
    },
    {
      word: "終電",
      reading: "しゅうでん",
      exampleReading: "いそがないと、しゅうでんにまにあわないよ。",
      chapter: 1,
      fr: {
        meaning: "dernier train",
        note: "Le dernier train de la journée. Le premier du matin s'appelle 始発.",
        example: [
          "急がないと、終電に間に合わないよ。",
          "Dépêche-toi, on va rater le dernier train.",
        ],
      },
      en: {
        meaning: "last train",
        note: "The last train of the day. The first one in the morning is called 始発.",
        example: [
          "急がないと、終電に間に合わないよ。",
          "If we don't hurry, we'll miss the last train.",
        ],
      },
    },
    {
      word: "予約",
      reading: "よやく",
      exampleReading: "よやくしたたなかです。",
      chapter: 2,
      fr: {
        meaning: "réservation",
        note: "Pour un hôtel, un restaurant ou un rendez-vous chez le médecin. La phrase d'exemple suffit pour s'annoncer à l'accueil.",
        example: ["予約した田中です。", "Bonjour, j'ai réservé au nom de Tanaka."],
      },
      en: {
        meaning: "reservation, booking",
        note: "For a hotel, a restaurant or a doctor's appointment. The example is all you need to say at the front desk.",
        example: ["予約した田中です。", "Hi, I have a reservation under Tanaka."],
      },
    },
    {
      word: "チェックイン",
      reading: "ちぇっくいん",
      exampleReading: "チェックインはなんじからですか。",
      chapter: 2,
      fr: {
        meaning: "arrivée, enregistrement",
        note: "S'emploie à l'hôtel comme à l'aéroport. Avec する, il devient un verbe.",
        example: [
          "チェックインは何時からですか。",
          "À partir de quelle heure peut-on prendre la chambre ?",
        ],
      },
      en: {
        meaning: "check-in",
        note: "Used at hotels and airports alike. Add する to make it a verb.",
        example: ["チェックインは何時からですか。", "What time does check-in start?"],
      },
    },
    {
      word: "部屋",
      reading: "へや",
      exampleReading: "うみがみえるへやがいいです。",
      chapter: 2,
      fr: {
        meaning: "chambre, pièce",
        note: "Désigne une chambre d'hôtel comme n'importe quelle pièce d'une maison. Le personnel dit poliment お部屋.",
        example: ["海が見える部屋がいいです。", "J'aimerais une chambre avec vue sur la mer."],
      },
      en: {
        meaning: "room",
        note: "A hotel room, or any room in a home. Staff will politely say お部屋.",
        example: ["海が見える部屋がいいです。", "I'd like a room with a view of the sea."],
      },
    },
    {
      word: "鍵",
      reading: "かぎ",
      exampleReading: "すみません、へやにかぎをわすれてしまいました。",
      chapter: 2,
      fr: {
        meaning: "clé",
        note: "Désigne la clé, mais aussi la serrure. « Fermer à clé » se dit 鍵をかける.",
        example: [
          "すみません、部屋に鍵を忘れてしまいました。",
          "Excusez-moi, j'ai oublié ma clé dans la chambre.",
        ],
      },
      en: {
        meaning: "key",
        note: "It means the key, but also the lock. “To lock” is 鍵をかける.",
        example: [
          "すみません、部屋に鍵を忘れてしまいました。",
          "Excuse me, I left my key in the room.",
        ],
      },
    },
    {
      word: "朝食",
      reading: "ちょうしょく",
      exampleReading: "ちょうしょくはいっかいのレストランです。",
      chapter: 2,
      fr: {
        meaning: "petit déjeuner",
        note: "Le mot des hôtels et des menus. Dans la conversation, on dit plutôt 朝ごはん.",
        example: [
          "朝食は一階のレストランです。",
          "Le petit déjeuner est servi au restaurant du rez-de-chaussée.",
        ],
      },
      en: {
        meaning: "breakfast",
        note: "The word used by hotels and menus. In conversation, people usually say 朝ごはん.",
        example: [
          "朝食は一階のレストランです。",
          "Breakfast is served in the restaurant on the ground floor.",
        ],
      },
    },
    {
      word: "素泊まり",
      reading: "すどまり",
      exampleReading: "すどまりでおねがいします。",
      chapter: 2,
      fr: {
        meaning: "nuit sans repas",
        note: "Formule où l'on paie seulement la nuit. À comparer avec 朝食付き, petit déjeuner compris.",
        example: ["素泊まりでお願いします。", "Ce sera sans les repas, s'il vous plaît."],
      },
      en: {
        meaning: "room only, no meals",
        note: "A rate that covers only the night's stay. Compare 朝食付き, breakfast included.",
        example: ["素泊まりでお願いします。", "Room only, please."],
      },
    },
    {
      word: "満室",
      reading: "まんしつ",
      exampleReading: "あいにく、こんやはまんしつです。",
      chapter: 2,
      fr: {
        meaning: "complet",
        note: "Se dit d'un hôtel qui n'a plus de chambre libre. Le contraire est 空室, chambre libre.",
        example: ["あいにく、今夜は満室です。", "Désolé, nous sommes complets ce soir."],
      },
      en: {
        meaning: "no vacancy, fully booked",
        note: "Said of a hotel with no rooms left. The opposite is 空室, a vacant room.",
        example: ["あいにく、今夜は満室です。", "I'm afraid we're fully booked tonight."],
      },
    },
    {
      word: "チェックアウト",
      reading: "ちぇっくあうと",
      exampleReading: "チェックアウトのあと、にもつをあずかってもらえますか。",
      chapter: 2,
      fr: {
        meaning: "départ de l'hôtel",
        note: "Le moment où l'on rend la chambre. L'exemple est utile pour visiter encore un peu sans ses valises.",
        example: [
          "チェックアウトのあと、荷物を預かってもらえますか。",
          "Pouvez-vous garder mes bagages après mon départ ?",
        ],
      },
      en: {
        meaning: "check-out",
        note: "When you hand back the room. The example is handy if you want to keep sightseeing without your bags.",
        example: [
          "チェックアウトのあと、荷物を預かってもらえますか。",
          "Could you look after my luggage after I check out?",
        ],
      },
    },
    {
      word: "どこですか",
      reading: "どこですか",
      exampleReading: "すみません、トイレはどこですか。",
      chapter: 3,
      fr: {
        meaning: "où est… ?",
        note: "On met le lieu devant, suivi de は. Commencer par すみません rend la question polie.",
        example: ["すみません、トイレはどこですか。", "Excusez-moi, où sont les toilettes ?"],
      },
      en: {
        meaning: "where is…?",
        note: "Put the place first, followed by は. Opening with すみません keeps the question polite.",
        example: ["すみません、トイレはどこですか。", "Excuse me, where is the restroom?"],
      },
    },
    {
      word: "まっすぐ",
      reading: "まっすぐ",
      exampleReading: "このみちをまっすぐいってください。",
      chapter: 3,
      fr: {
        meaning: "tout droit",
        note: "Souvent le premier mot d'une explication. Se dit aussi d'une personne franche et droite.",
        example: ["この道をまっすぐ行ってください。", "Continuez tout droit dans cette rue."],
      },
      en: {
        meaning: "straight ahead",
        note: "Often the first word of any directions. It can also describe an honest, straightforward person.",
        example: ["この道をまっすぐ行ってください。", "Go straight down this street."],
      },
    },
    {
      word: "右",
      reading: "みぎ",
      exampleReading: "つぎのかどをみぎにまがってください。",
      chapter: 3,
      fr: {
        meaning: "droite",
        note: "Avec に曲がる, « tourner à ». « Le côté droit » se dit 右側.",
        example: ["次の角を右に曲がってください。", "Tournez à droite au prochain coin de rue."],
      },
      en: {
        meaning: "right",
        note: "Use it with に曲がる, “to turn”. “The right-hand side” is 右側.",
        example: ["次の角を右に曲がってください。", "Turn right at the next corner."],
      },
    },
    {
      word: "左",
      reading: "ひだり",
      exampleReading: "ぎんこうはひだりにあります。",
      chapter: 3,
      fr: {
        meaning: "gauche",
        note: "Son kanji ressemble à celui de la droite, 右 : regardez la partie du bas pour les distinguer.",
        example: ["銀行は左にあります。", "La banque est à gauche."],
      },
      en: {
        meaning: "left",
        note: "Its kanji looks a lot like 右, right: check the lower part to tell them apart.",
        example: ["銀行は左にあります。", "The bank is on the left."],
      },
    },
    {
      word: "信号",
      reading: "しんごう",
      exampleReading: "ふたつめのしんごうをひだりです。",
      chapter: 3,
      fr: {
        meaning: "feu de circulation",
        note: "Un repère très courant quand on explique un chemin. Le feu vert se dit 青, littéralement « bleu ».",
        example: ["二つ目の信号を左です。", "C'est à gauche au deuxième feu."],
      },
      en: {
        meaning: "traffic light",
        note: "A very common landmark in directions. A green light is called 青, literally “blue”.",
        example: ["二つ目の信号を左です。", "Go left at the second light."],
      },
    },
    {
      word: "近く",
      reading: "ちかく",
      exampleReading: "このちかくにコンビニはありますか。",
      chapter: 3,
      fr: {
        meaning: "près d'ici, les environs",
        note: "この近くに… ありますか permet de demander n'importe quel lieu. Le contraire est 遠く, au loin.",
        example: [
          "この近くにコンビニはありますか。",
          "Est-ce qu'il y a une supérette près d'ici ?",
        ],
      },
      en: {
        meaning: "nearby, the area around",
        note: "この近くに… ありますか works for asking about any kind of place. The opposite is 遠く, far away.",
        example: ["この近くにコンビニはありますか。", "Is there a convenience store near here?"],
      },
    },
    {
      word: "地図",
      reading: "ちず",
      exampleReading: "ちずでみるとちかいけど、さかがおおいよ。",
      chapter: 3,
      fr: {
        meaning: "carte, plan",
        note: "Vaut pour une carte en papier comme pour celle du téléphone.",
        example: [
          "地図で見ると近いけど、坂が多いよ。",
          "Sur la carte, ça a l'air près, mais ça monte beaucoup.",
        ],
      },
      en: {
        meaning: "map",
        note: "Works for a paper map as well as the one on your phone.",
        example: [
          "地図で見ると近いけど、坂が多いよ。",
          "It looks close on the map, but there are a lot of hills.",
        ],
      },
    },
    {
      word: "道に迷う",
      reading: "みちにまよう",
      exampleReading: "すみません、みちにまよってしまいました。",
      chapter: 3,
      fr: {
        meaning: "se perdre en chemin",
        note: "迷う seul veut aussi dire « hésiter ». Avec 道に, on parle bien de s'être égaré.",
        example: ["すみません、道に迷ってしまいました。", "Excusez-moi, je me suis perdu."],
      },
      en: {
        meaning: "to get lost",
        note: "On its own, 迷う can also mean “to be unable to decide”. With 道に, it clearly means losing your way.",
        example: ["すみません、道に迷ってしまいました。", "Excuse me, I'm lost."],
      },
    },
    {
      word: "助けて",
      reading: "たすけて",
      exampleReading: "たすけて！だれかきて！",
      chapter: 4,
      fr: {
        meaning: "à l'aide !",
        note: "Le cri d'urgence. Pour demander un simple coup de main, on dit plutôt 手伝って.",
        example: ["助けて！誰か来て！", "À l'aide ! Quelqu'un, vite !"],
      },
      en: {
        meaning: "help!",
        note: "What you shout in an emergency. To ask for a hand with something, say 手伝って instead.",
        example: ["助けて！誰か来て！", "Help! Somebody, come quickly!"],
      },
    },
    {
      word: "救急車",
      reading: "きゅうきゅうしゃ",
      exampleReading: "きゅうきゅうしゃをよんでください。",
      chapter: 4,
      fr: {
        meaning: "ambulance",
        note: "Avec le verbe 呼ぶ, « appeler ». La phrase d'exemple mérite d'être apprise par cœur.",
        example: ["救急車を呼んでください。", "Appelez une ambulance, s'il vous plaît."],
      },
      en: {
        meaning: "ambulance",
        note: "Goes with the verb 呼ぶ, “to call”. The example is worth learning by heart.",
        example: ["救急車を呼んでください。", "Please call an ambulance."],
      },
    },
    {
      word: "病院",
      reading: "びょういん",
      exampleReading: "びょういんにつれていってもらえますか。",
      chapter: 4,
      fr: {
        meaning: "hôpital",
        note: "Attention à la prononciation : 美容院 (びよういん), très proche, désigne le salon de coiffure.",
        example: ["病院に連れて行ってもらえますか。", "Pouvez-vous m'emmener à l'hôpital ?"],
      },
      en: {
        meaning: "hospital",
        note: "Watch the pronunciation: 美容院 (びよういん) sounds very close but means a hair salon.",
        example: ["病院に連れて行ってもらえますか。", "Could you take me to the hospital?"],
      },
    },
    {
      word: "薬局",
      reading: "やっきょく",
      exampleReading: "やっきょくでかぜぐすりをかいました。",
      chapter: 4,
      fr: {
        meaning: "pharmacie",
        note: "On y présente son ordonnance, 処方箋. Les grands magasins de médicaments et de cosmétiques s'appellent ドラッグストア.",
        example: [
          "薬局で風邪薬を買いました。",
          "J'ai acheté un médicament contre le rhume à la pharmacie.",
        ],
      },
      en: {
        meaning: "pharmacy",
        note: "Where you take a prescription, 処方箋. The larger shops selling medicine and cosmetics are called ドラッグストア.",
        example: ["薬局で風邪薬を買いました。", "I bought some cold medicine at the pharmacy."],
      },
    },
    {
      word: "警察",
      reading: "けいさつ",
      exampleReading: "けいさつにでんわしたほうがいいですよ。",
      chapter: 4,
      fr: {
        meaning: "police",
        note: "Désigne l'institution. Un agent se dit 警察官, ou お巡りさん plus familièrement.",
        example: ["警察に電話したほうがいいですよ。", "Vous devriez appeler la police."],
      },
      en: {
        meaning: "police",
        note: "The police as an institution. An officer is 警察官, or お巡りさん in everyday speech.",
        example: ["警察に電話したほうがいいですよ。", "You should call the police."],
      },
    },
    {
      word: "交番",
      reading: "こうばん",
      exampleReading: "えきまえのこうばんでみちをききました。",
      chapter: 4,
      fr: {
        meaning: "poste de police de quartier",
        note: "Petit poste de police, souvent près des gares. On y va pour un objet perdu ou pour demander son chemin.",
        example: [
          "駅前の交番で道を聞きました。",
          "J'ai demandé mon chemin au poste de police devant la gare.",
        ],
      },
      en: {
        meaning: "neighborhood police box",
        note: "A small police post, often near a station. People go there about lost property or to ask the way.",
        example: [
          "駅前の交番で道を聞きました。",
          "I asked for directions at the police box in front of the station.",
        ],
      },
    },
    {
      word: "財布をなくしました",
      reading: "さいふをなくしました",
      exampleReading: "でんしゃのなかでさいふをなくしました。",
      chapter: 4,
      fr: {
        meaning: "j'ai perdu mon portefeuille",
        note: "Remplacez 財布 par ce qui manque : パスポート, 携帯, 鍵. Pour un vol, on dit 盗まれました.",
        example: ["電車の中で財布をなくしました。", "J'ai perdu mon portefeuille dans le train."],
      },
      en: {
        meaning: "I lost my wallet",
        note: "Swap 財布 for whatever is missing: パスポート, 携帯, 鍵. If it was stolen, say 盗まれました.",
        example: ["電車の中で財布をなくしました。", "I lost my wallet on the train."],
      },
    },
    {
      word: "落とし物",
      reading: "おとしもの",
      exampleReading: "すみません、おとしものはとどいていませんか。",
      chapter: 4,
      fr: {
        meaning: "objet perdu",
        note: "Un objet tombé ou égaré en route. Une affaire oubliée quelque part se dit plutôt 忘れ物.",
        example: [
          "すみません、落とし物は届いていませんか。",
          "Excusez-moi, on ne vous a pas rapporté un objet perdu ?",
        ],
      },
      en: {
        meaning: "lost item",
        note: "Something dropped or lost along the way. An item left behind somewhere is usually called 忘れ物.",
        example: [
          "すみません、落とし物は届いていませんか。",
          "Excuse me, has any lost property been handed in?",
        ],
      },
    },
  ],
};
