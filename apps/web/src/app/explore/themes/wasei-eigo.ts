import type { Theme } from "./types";

export const theme: Theme = {
  slug: "wasei-eigo",
  heading: "和製英語",
  title: {
    fr: "Faux anglais",
    en: "Japanese-made English",
  },
  description: {
    fr: "Des mots qui sonnent anglais, mais que les anglophones ne comprennent pas ainsi.",
    en: "Words that sound English but mean something else, or nothing, to English speakers.",
  },
  intro: {
    fr: "On croit les reconnaître au premier coup d'œil, ces mots venus de l'anglais, et pourtant ils ont pris au Japon une tout autre vie.",
    en: "At first glance they look like old friends from English, yet in Japan these words have taken on a life of their own.",
  },
  chapters: [
    {
      id: 1,
      title: {
        fr: "Maison et immeuble",
        en: "Home and buildings",
      },
      intro: {
        fr: "Poussons la porte : de la prise au chauffage, les faux amis sont partout.",
        en: "Step inside: from the wall socket to the heater, false friends are everywhere.",
      },
    },
    {
      id: 2,
      title: {
        fr: "Travail et bureau",
        en: "Work and office",
      },
      intro: {
        fr: "Au bureau, l'anglais semble régner, mais il parle japonais.",
        en: "The office seems to run on English, but it is English made in Japan.",
      },
    },
    {
      id: 3,
      title: {
        fr: "Voiture et transports",
        en: "Cars and transport",
      },
      intro: {
        fr: "En route, avec des mots qu'un garagiste anglais ne comprendrait pas toujours.",
        en: "Hit the road with words that might puzzle an English-speaking mechanic.",
      },
    },
    {
      id: 4,
      title: {
        fr: "Vie quotidienne",
        en: "Everyday life",
      },
      intro: {
        fr: "Vêtements, repas, vacances : les petits pièges de tous les jours.",
        en: "Clothes, meals, holidays: the little traps of daily life.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "マンション",
      reading: "まんしょん",
      exampleReading: "えきまえのマンションにすんでいます。",
      chapter: 1,
      fr: {
        meaning: "immeuble d'appartements, appartement",
        note: "En anglais, « mansion » désigne une immense demeure de riches. Pour un logement ordinaire, on dit « apartment » ou « condo ».",
        example: ["駅前のマンションに住んでいます。", "J'habite un appartement devant la gare."],
      },
      en: {
        meaning: "apartment building, condo",
        note: "In English, a “mansion” is a huge, luxurious house. A Japanese マンション is an ordinary flat in a mid-rise or high-rise building.",
        example: [
          "駅前のマンションに住んでいます。",
          "I live in an apartment in front of the station.",
        ],
      },
    },
    {
      word: "コンセント",
      reading: "こんせんと",
      exampleReading: "このへやはコンセントがすくない。",
      chapter: 1,
      fr: {
        meaning: "prise de courant",
        note: "Un anglophone entendrait « consent », le consentement. La prise murale se dit « outlet » aux États-Unis et « socket » au Royaume-Uni.",
        example: [
          "この部屋はコンセントが少ない。",
          "Il n'y a pas beaucoup de prises dans cette pièce.",
        ],
      },
      en: {
        meaning: "power outlet, wall socket",
        note: "English speakers would hear “consent”, as in permission. The thing on the wall is an “outlet” in the US and a “socket” in the UK.",
        example: ["この部屋はコンセントが少ない。", "There aren't many outlets in this room."],
      },
    },
    {
      word: "リフォーム",
      reading: "りふぉーむ",
      exampleReading: "だいどころをリフォームしたい。",
      chapter: 1,
      fr: {
        meaning: "travaux de rénovation",
        note: "En anglais, « reform » s'applique aux lois ou aux institutions, pas à une cuisine. Pour une maison, on dit « renovate » ou « remodel ».",
        example: ["台所をリフォームしたい。", "J'aimerais refaire la cuisine."],
      },
      en: {
        meaning: "home renovation, remodeling",
        note: "In English, you “reform” a law or an institution, not a kitchen. For a house, the word is “renovate” or “remodel”.",
        example: ["台所をリフォームしたい。", "I'd like to remodel the kitchen."],
      },
    },
    {
      word: "ワンルーム",
      reading: "わんるーむ",
      exampleReading: "ワンルームでひとりぐらしをしています。",
      chapter: 1,
      fr: {
        meaning: "studio",
        note: "« One room » veut seulement dire « une pièce » et ne suffit pas à nommer un logement. L'anglais dit « studio » ou « studio apartment ».",
        example: ["ワンルームで一人暮らしをしています。", "Je vis seul dans un studio."],
      },
      en: {
        meaning: "studio apartment",
        note: "On its own, “one room” just counts rooms; it doesn't name a type of home. English speakers say “studio” or “studio apartment”.",
        example: ["ワンルームで一人暮らしをしています。", "I live alone in a studio apartment."],
      },
    },
    {
      word: "クーラー",
      reading: "くーらー",
      exampleReading: "あついからクーラーをつけよう。",
      chapter: 1,
      fr: {
        meaning: "climatiseur",
        note: "Pour un anglophone, un « cooler » est plutôt une glacière de pique-nique. L'appareil qui rafraîchit la pièce est un « air conditioner ».",
        example: ["暑いからクーラーをつけよう。", "Il fait chaud, allumons la clim."],
      },
      en: {
        meaning: "air conditioner",
        note: "To many English speakers, a “cooler” is the box that keeps picnic drinks cold. The machine that cools a room is an “air conditioner”.",
        example: ["暑いからクーラーをつけよう。", "It's hot, so let's turn on the AC."],
      },
    },
    {
      word: "ストーブ",
      reading: "すとーぶ",
      exampleReading: "さむいので、ストーブをつけました。",
      chapter: 1,
      fr: {
        meaning: "poêle, appareil de chauffage",
        note: "En anglais, « stove » évoque d'abord la cuisinière. En japonais, ストーブ sert à chauffer la pièce : c'est un « heater ».",
        example: [
          "寒いので、ストーブをつけました。",
          "Comme il faisait froid, j'ai allumé le chauffage.",
        ],
      },
      en: {
        meaning: "room heater",
        note: "In English, “stove” usually brings to mind the thing you cook on. A Japanese ストーブ is there to warm the room, so “heater” is the closer word.",
        example: ["寒いので、ストーブをつけました。", "It was cold, so I turned on the heater."],
      },
    },
    {
      word: "マイホーム",
      reading: "まいほーむ",
      exampleReading: "いつかマイホームをかいたいです。",
      chapter: 1,
      fr: {
        meaning: "maison à soi",
        note: "En anglais, « my home » veut dire « chez moi », même quand on est locataire. Le mot japonais parle le plus souvent d'un logement dont on est propriétaire, même celui de quelqu'un d'autre.",
        example: [
          "いつかマイホームを買いたいです。",
          "J'aimerais acheter ma propre maison un jour.",
        ],
      },
      en: {
        meaning: "a home of one's own",
        note: "In English, “my home” is simply where I live, rented or not. The Japanese word usually means a home that its occupant owns, even when it is someone else's.",
        example: ["いつかマイホームを買いたいです。", "I'd like to buy a home of my own someday."],
      },
    },
    {
      word: "フロント",
      reading: "ふろんと",
      exampleReading: "かぎはフロントにあずけてください。",
      chapter: 1,
      fr: {
        meaning: "réception (d'un hôtel)",
        note: "« Front » tout seul désigne l'avant de quelque chose. Dans un hôtel, un anglophone cherche le « front desk » ou la « reception ».",
        example: ["鍵はフロントに預けてください。", "Veuillez laisser la clé à la réception."],
      },
      en: {
        meaning: "front desk, reception",
        note: "By itself, “front” just means the forward side of something. In a hotel, English speakers look for the “front desk” or “reception”.",
        example: ["鍵はフロントに預けてください。", "Please leave your key at the front desk."],
      },
    },
    {
      word: "サラリーマン",
      reading: "さらりーまん",
      exampleReading: "ちちはふつうのサラリーマンです。",
      chapter: 2,
      fr: {
        meaning: "employé de bureau, salarié",
        note: "« Salaryman » n'est guère connu en anglais que pour parler du Japon. Ailleurs, on dit « office worker » ou « company employee ».",
        example: ["父は普通のサラリーマンです。", "Mon père est un simple employé de bureau."],
      },
      en: {
        meaning: "office worker, company employee",
        note: "English speakers know “salaryman” mostly as a word about Japan. For anyone else, they say “office worker”.",
        example: ["父は普通のサラリーマンです。", "My father is an ordinary office worker."],
      },
    },
    {
      word: "フリーター",
      reading: "ふりーたー",
      exampleReading: "そつぎょうしてから、ずっとフリーターです。",
      chapter: 2,
      fr: {
        meaning: "jeune vivant de petits boulots",
        note: "En anglais, on ne rencontre guère « freeter » que dans des textes sur le Japon. Il ne faut pas le confondre avec « freelancer », qui désigne un travailleur indépendant.",
        example: [
          "卒業してから、ずっとフリーターです。",
          "Depuis la fin de mes études, je vis de petits boulots.",
        ],
      },
      en: {
        meaning: "young person living on part-time jobs",
        note: "In English, “freeter” appears mostly in writing about Japan. Don't confuse it with “freelancer”, which means someone self-employed.",
        example: [
          "卒業してから、ずっとフリーターです。",
          "I've been getting by on part-time jobs ever since I graduated.",
        ],
      },
    },
    {
      word: "ノートパソコン",
      reading: "のーとぱそこん",
      exampleReading: "かいぎにノートパソコンをもっていきます。",
      chapter: 2,
      fr: {
        meaning: "ordinateur portable",
        note: "Un anglophone ne reconnaîtrait pas « note paso-kon ». Il dit « laptop », parfois « notebook ».",
        example: [
          "会議にノートパソコンを持っていきます。",
          "J'apporte mon ordinateur portable à la réunion.",
        ],
      },
      en: {
        meaning: "laptop",
        note: "English speakers wouldn't recognise “note paso-kon”. They say “laptop”, or sometimes “notebook”.",
        example: ["会議にノートパソコンを持っていきます。", "I'm taking my laptop to the meeting."],
      },
    },
    {
      word: "クレーム",
      reading: "くれーむ",
      exampleReading: "きゃくからクレームがきた。",
      chapter: 2,
      fr: {
        meaning: "réclamation, plainte d'un client",
        note: "En anglais, « claim » est une affirmation, ou une demande d'indemnisation. Le client mécontent, lui, fait une « complaint ».",
        example: ["客からクレームが来た。", "Un client s'est plaint."],
      },
      en: {
        meaning: "customer complaint",
        note: "In English, a “claim” is a statement, or a request for money from an insurer. An unhappy customer makes a “complaint”.",
        example: ["客からクレームが来た。", "We got a complaint from a customer."],
      },
    },
    {
      word: "リストラ",
      reading: "りすとら",
      exampleReading: "ともだちがリストラされた。",
      chapter: 2,
      fr: {
        meaning: "licenciement économique",
        note: "Le mot abrège « restructuring », la réorganisation d'une entreprise. En japonais, il se dit aussi de la personne qui perd son poste ; en anglais, elle est « laid off ».",
        example: ["友達がリストラされた。", "Un ami a été licencié."],
      },
      en: {
        meaning: "layoff, being let go",
        note: "It is short for “restructuring”, which in English happens to a company. In Japanese it also happens to a person, who in English gets “laid off”.",
        example: ["友達がリストラされた。", "A friend of mine got laid off."],
      },
    },
    {
      word: "ブラインドタッチ",
      reading: "ぶらいんどたっち",
      exampleReading: "ブラインドタッチができるようになりたい。",
      chapter: 2,
      fr: {
        meaning: "frappe sans regarder le clavier",
        note: "« Blind touch » n'évoque pas le clavier pour un anglophone. L'expression anglaise est « touch typing ».",
        example: [
          "ブラインドタッチができるようになりたい。",
          "J'aimerais savoir taper sans regarder le clavier.",
        ],
      },
      en: {
        meaning: "touch typing",
        note: "“Blind touch” wouldn't make an English speaker think of a keyboard. The usual expression is “touch typing”.",
        example: ["ブラインドタッチができるようになりたい。", "I want to learn to touch-type."],
      },
    },
    {
      word: "シャープペンシル",
      reading: "しゃーぷぺんしる",
      exampleReading: "シャープペンシルのしんがなくなった。",
      chapter: 2,
      fr: {
        meaning: "porte-mine, critérium",
        note: "Un anglophone comprendrait un crayon bien taillé (« sharp pencil »). L'objet s'appelle « mechanical pencil » ou « propelling pencil ». À l'oral, le japonais abrège en シャーペン.",
        example: ["シャープペンシルの芯がなくなった。", "Je n'ai plus de mine dans mon critérium."],
      },
      en: {
        meaning: "mechanical pencil",
        note: "An English speaker would picture an ordinary pencil with a sharp point. In conversation, Japanese shortens the word to シャーペン.",
        example: [
          "シャープペンシルの芯がなくなった。",
          "My mechanical pencil has run out of lead.",
        ],
      },
    },
    {
      word: "スキルアップ",
      reading: "すきるあっぷ",
      exampleReading: "スキルアップのためにえいごをべんきょうしています。",
      chapter: 2,
      fr: {
        meaning: "développement de ses compétences",
        note: "« Skill up » s'entend parfois en anglais, mais le nom ne s'emploie pas ainsi. On dit plutôt « improve your skills » ou « upskilling ».",
        example: [
          "スキルアップのために英語を勉強しています。",
          "J'étudie l'anglais pour développer mes compétences.",
        ],
      },
      en: {
        meaning: "improving one's skills",
        note: "You may hear “skill up” as a verb, but not as an everyday noun like this. English speakers would rather say “improving my skills” or “upskilling”.",
        example: [
          "スキルアップのために英語を勉強しています。",
          "I'm studying English to improve my skills.",
        ],
      },
    },
    {
      word: "ハンドル",
      reading: "はんどる",
      exampleReading: "ハンドルをみぎにきってください。",
      chapter: 3,
      fr: {
        meaning: "volant, guidon",
        note: "En anglais, « handle » est une poignée, celle d'une porte ou d'une valise. Le volant se dit « steering wheel », et le guidon « handlebars ».",
        example: ["ハンドルを右に切ってください。", "Tournez le volant à droite."],
      },
      en: {
        meaning: "steering wheel, handlebars",
        note: "In English, a “handle” is what you grab on a door or a suitcase. In Japanese, it is most often what you steer with, in a car or on a bicycle.",
        example: ["ハンドルを右に切ってください。", "Turn the steering wheel to the right."],
      },
    },
    {
      word: "ガソリンスタンド",
      reading: "がそりんすたんど",
      exampleReading: "つぎのガソリンスタンドでとまろう。",
      chapter: 3,
      fr: {
        meaning: "station-service",
        note: "« Gasoline stand » se devine, mais ne se dit pas. On parle de « gas station » aux États-Unis et de « petrol station » au Royaume-Uni.",
        example: [
          "次のガソリンスタンドで止まろう。",
          "Arrêtons-nous à la prochaine station-service.",
        ],
      },
      en: {
        meaning: "gas station, petrol station",
        note: "English speakers might guess “gasoline stand”, but nobody says it. It is a “gas station” in the US and a “petrol station” in the UK.",
        example: ["次のガソリンスタンドで止まろう。", "Let's stop at the next gas station."],
      },
    },
    {
      word: "ペーパードライバー",
      reading: "ぺーぱーどらいばー",
      exampleReading: "ペーパードライバーなので、うんてんはこわいです。",
      chapter: 3,
      fr: {
        meaning: "titulaire du permis qui ne conduit presque jamais",
        note: "« Paper driver » ne veut rien dire pour un anglophone, et l'anglais n'a pas de mot courant pour cette idée. Il faut l'expliquer : on a le permis, mais on ne conduit presque jamais.",
        example: [
          "ペーパードライバーなので、運転は怖いです。",
          "J'ai le permis, mais je ne conduis jamais, alors prendre le volant me fait peur.",
        ],
      },
      en: {
        meaning: "licensed driver who hardly ever drives",
        note: "“Paper driver” means nothing to English speakers, and English has no everyday word for the idea. You have to explain it: someone with a licence who hardly ever drives.",
        example: [
          "ペーパードライバーなので、運転は怖いです。",
          "I have a licence but never drive, so getting behind the wheel scares me.",
        ],
      },
    },
    {
      word: "フロントガラス",
      reading: "ふろんとがらす",
      exampleReading: "フロントガラスがよごれている。",
      chapter: 3,
      fr: {
        meaning: "pare-brise",
        note: "« Front glass » ne serait pas le mot attendu. Le pare-brise se dit « windshield » aux États-Unis et « windscreen » au Royaume-Uni.",
        example: ["フロントガラスが汚れている。", "Le pare-brise est sale."],
      },
      en: {
        meaning: "windshield, windscreen",
        note: "“Front glass” isn't the usual term in English. Americans say “windshield” and the British say “windscreen”.",
        example: ["フロントガラスが汚れている。", "The windshield is dirty."],
      },
    },
    {
      word: "バックミラー",
      reading: "ばっくみらー",
      exampleReading: "バックミラーでうしろをかくにんした。",
      chapter: 3,
      fr: {
        meaning: "rétroviseur",
        note: "« Back mirror » laisserait un anglophone hésitant. Il dit « rear-view mirror ».",
        example: [
          "バックミラーで後ろを確認した。",
          "J'ai regardé derrière moi dans le rétroviseur.",
        ],
      },
      en: {
        meaning: "rear-view mirror",
        note: "“Back mirror” would make an English speaker hesitate. The normal term is “rear-view mirror”.",
        example: ["バックミラーで後ろを確認した。", "I checked behind me in the rear-view mirror."],
      },
    },
    {
      word: "オープンカー",
      reading: "おーぷんかー",
      exampleReading: "オープンカーでうみまでいきたい。",
      chapter: 3,
      fr: {
        meaning: "voiture décapotable, cabriolet",
        note: "Un anglophone pourrait imaginer une voiture ouverte, aux portières non fermées. La décapotable se dit « convertible ».",
        example: [
          "オープンカーで海まで行きたい。",
          "J'aimerais aller jusqu'à la mer en décapotable.",
        ],
      },
      en: {
        meaning: "convertible",
        note: "An English speaker might picture a car someone forgot to close. A car with a folding roof is a “convertible”.",
        example: [
          "オープンカーで海まで行きたい。",
          "I'd love to drive to the sea in a convertible.",
        ],
      },
    },
    {
      word: "キャンピングカー",
      reading: "きゃんぴんぐかー",
      exampleReading: "なつやすみにキャンピングカーをかりた。",
      chapter: 3,
      fr: {
        meaning: "camping-car",
        note: "« Camping-car » se dit en français, mais pas en anglais. Un anglophone dit « camper », « RV » ou « motorhome ».",
        example: [
          "夏休みにキャンピングカーを借りた。",
          "On a loué un camping-car pour les vacances d'été.",
        ],
      },
      en: {
        meaning: "camper van, RV, motorhome",
        note: "“Camping car” sounds like any car you take camping. English speakers say “RV”, “motorhome” or “camper van”.",
        example: [
          "夏休みにキャンピングカーを借りた。",
          "We rented a camper van for the summer holidays.",
        ],
      },
    },
    {
      word: "ゴールデンウィーク",
      reading: "ごーるでんうぃーく",
      exampleReading: "ゴールデンウィークはどこもこんでいる。",
      chapter: 4,
      fr: {
        meaning: "jours fériés de fin avril-début mai",
        note: "« Golden Week » n'évoque aucune date pour un anglophone qui ne connaît pas l'Asie. Il faut préciser qu'il s'agit d'une série de jours fériés japonais.",
        example: [
          "ゴールデンウィークはどこも混んでいる。",
          "Pendant la Golden Week, il y a du monde partout.",
        ],
      },
      en: {
        meaning: "late April to early May holidays",
        note: "“Golden Week” won't suggest any dates to an English speaker unfamiliar with Asia. You need to explain that it is a run of Japanese public holidays.",
        example: [
          "ゴールデンウィークはどこも混んでいる。",
          "Everywhere is crowded during Golden Week.",
        ],
      },
    },
    {
      word: "ワイシャツ",
      reading: "わいしゃつ",
      exampleReading: "ワイシャツにアイロンをかけた。",
      chapter: 4,
      fr: {
        meaning: "chemise de ville",
        note: "Un anglophone entendrait « Y shirt » et penserait peut-être à un cousin du T-shirt. La chemise de ville se dit « dress shirt » ou simplement « shirt ». Le mot japonais vient de « white shirt ».",
        example: ["ワイシャツにアイロンをかけた。", "J'ai repassé ma chemise."],
      },
      en: {
        meaning: "dress shirt",
        note: "An English speaker would hear “Y shirt” and might imagine a cousin of the T-shirt. The Japanese word comes from “white shirt”, but the shirt can also be a pale colour.",
        example: ["ワイシャツにアイロンをかけた。", "I ironed my dress shirt."],
      },
    },
    {
      word: "ペットボトル",
      reading: "ぺっとぼとる",
      exampleReading: "ペットボトルのおちゃをかった。",
      chapter: 4,
      fr: {
        meaning: "bouteille en plastique",
        note: "PET est le nom d'un plastique, mais un anglophone entendrait « pet », l'animal de compagnie. Dans la vie courante, il dit « plastic bottle ».",
        example: ["ペットボトルのお茶を買った。", "J'ai acheté une bouteille de thé."],
      },
      en: {
        meaning: "plastic bottle",
        note: "PET is the name of a plastic, but most English speakers would think of a pet animal. In everyday speech they say “plastic bottle”.",
        example: ["ペットボトルのお茶を買った。", "I bought a bottle of tea."],
      },
    },
    {
      word: "テンション",
      reading: "てんしょん",
      exampleReading: "きょうはみんなテンションがたかいね。",
      chapter: 4,
      fr: {
        meaning: "entrain, excitation",
        note: "En anglais, « tension » évoque le stress ou un conflit. En japonais, avoir une テンション élevée, c'est être plein d'énergie.",
        example: ["今日はみんなテンションが高いね。", "Tout le monde est survolté aujourd'hui !"],
      },
      en: {
        meaning: "energy, high spirits",
        note: "In English, “tension” suggests stress or conflict. In Japanese, high テンション means that someone is excited and full of energy.",
        example: ["今日はみんなテンションが高いね。", "Everyone's so hyper today!"],
      },
    },
    {
      word: "バイキング",
      reading: "ばいきんぐ",
      exampleReading: "ホテルのちょうしょくはバイキングです。",
      chapter: 4,
      fr: {
        meaning: "buffet à volonté",
        note: "Un anglophone penserait aux Vikings, les guerriers scandinaves. Pour le repas, il dit « buffet » ou « all-you-can-eat ».",
        example: [
          "ホテルの朝食はバイキングです。",
          "À l'hôtel, le petit déjeuner est un buffet à volonté.",
        ],
      },
      en: {
        meaning: "all-you-can-eat buffet",
        note: "English speakers would think of Vikings, the Norse seafarers. For the meal, they say “buffet”.",
        example: ["ホテルの朝食はバイキングです。", "Breakfast at the hotel is a buffet."],
      },
    },
    {
      word: "スマート",
      reading: "すまーと",
      exampleReading: "かれはせがたかくてスマートだ。",
      chapter: 4,
      fr: {
        meaning: "mince, svelte",
        note: "En anglais, « smart » veut dire intelligent ou, surtout au Royaume-Uni, élégant. Dit d'une silhouette, スマート correspond à « slim ».",
        example: ["彼は背が高くてスマートだ。", "Il est grand et mince."],
      },
      en: {
        meaning: "slim, slender",
        note: "In English, “smart” means clever or, especially in the UK, well dressed. Said of someone's figure, スマート means “slim”.",
        example: ["彼は背が高くてスマートだ。", "He's tall and slim."],
      },
    },
    {
      word: "ハイタッチ",
      reading: "はいたっち",
      exampleReading: "しあいのあと、みんなでハイタッチをした。",
      chapter: 4,
      fr: {
        meaning: "geste de se taper dans la main",
        note: "Un anglophone ne reconnaîtrait pas le geste derrière « high touch ». Il dit « high five ».",
        example: [
          "試合の後、みんなでハイタッチをした。",
          "Après le match, on s'est tous tapé dans la main.",
        ],
      },
      en: {
        meaning: "high five",
        note: "English speakers wouldn't recognise the gesture from “high touch”. They call it a “high five”.",
        example: [
          "試合の後、みんなでハイタッチをした。",
          "After the game, we all high-fived each other.",
        ],
      },
    },
    {
      word: "モーニングコール",
      reading: "もーにんぐこーる",
      exampleReading: "ろくじにモーニングコールをおねがいします。",
      chapter: 4,
      fr: {
        meaning: "appel de réveil",
        note: "« Morning call » ferait penser à n'importe quel appel passé le matin. À l'hôtel, un anglophone demande un « wake-up call ».",
        example: [
          "六時にモーニングコールをお願いします。",
          "Pouvez-vous me réveiller par téléphone à six heures, s'il vous plaît ?",
        ],
      },
      en: {
        meaning: "wake-up call",
        note: "“Morning call” sounds like any phone call made in the morning. At a hotel, English speakers ask for a “wake-up call”.",
        example: [
          "六時にモーニングコールをお願いします。",
          "Could I have a wake-up call at six, please?",
        ],
      },
    },
  ],
};
