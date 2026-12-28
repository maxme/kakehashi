import type { Theme } from "./types";

export const theme: Theme = {
  slug: "untranslatable",
  heading: "訳せない言葉",
  title: { fr: "Mots difficiles à traduire", en: "Hard-to-translate words" },
  description: {
    fr: "Des mots japonais qui demandent une phrase entière en français ou en anglais.",
    en: "Japanese words that take a whole sentence to express in English or French.",
  },
  intro: {
    fr: "Une lumière entre les feuilles, une pile de livres jamais ouverts, un silence bien placé : le japonais a un mot pour chacun, et il nous faut une phrase pour les raconter.",
    en: "Light between the leaves, a pile of unopened books, a well-placed silence: Japanese has a word for each, and we need a sentence to tell their story.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Nature", en: "Nature" },
      intro: {
        fr: "Le vent, la lune, les fleurs et la lumière, saisis à un moment précis de l'année.",
        en: "Wind, moon, blossoms and light, each caught at a precise moment of the year.",
      },
    },
    {
      id: 2,
      title: { fr: "Sentiments", en: "Feelings" },
      intro: {
        fr: "Des émotions que l'on connaît tous, mais auxquelles on n'a pas toujours donné de nom.",
        en: "Emotions we all know, but have not always given a name.",
      },
    },
    {
      id: 3,
      title: { fr: "Esthétique", en: "Aesthetics" },
      intro: {
        fr: "Une certaine idée du beau : la retenue, le temps qui passe, ce qui reste en suspens.",
        en: "A certain idea of beauty: restraint, passing time, what is left unsaid.",
      },
    },
    {
      id: 4,
      title: { fr: "Vie quotidienne", en: "Everyday life" },
      intro: {
        fr: "À table, au bureau, chez soi : de petites situations que le japonais résume en un mot.",
        en: "At the table, at the office, at home: small situations Japanese sums up in a word.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "木漏れ日",
      reading: "こもれび",
      exampleReading: "こもれびのなかを、ゆっくりあるいた。",
      chapter: 1,
      fr: {
        meaning: "lumière à travers les feuilles",
        note: "La lumière du soleil qui filtre entre les feuilles des arbres. Un seul mot réunit le soleil, le feuillage et les taches claires au sol.",
        example: [
          "木漏れ日の中を、ゆっくり歩いた。",
          "J'ai marché lentement dans la lumière qui filtrait entre les arbres.",
        ],
      },
      en: {
        meaning: "sunlight through the leaves",
        note: "Sunlight filtering through the leaves of trees. A single word holds the sun, the foliage and the patches of light on the ground.",
        example: [
          "木漏れ日の中を、ゆっくり歩いた。",
          "I walked slowly through the dappled sunlight.",
        ],
      },
    },
    {
      word: "森林浴",
      reading: "しんりんよく",
      exampleReading: "しゅうまつはしんりんよくにでかけます。",
      chapter: 1,
      fr: {
        meaning: "bain de forêt",
        note: "Aller en forêt respirer l'air et le parfum des arbres, pour se faire du bien. Il ne s'agit pas de sport : on y va pour sa santé, sans se presser.",
        example: ["週末は森林浴に出かけます。", "Le week-end, je vais prendre un bain de forêt."],
      },
      en: {
        meaning: "forest bathing",
        note: "Going into the woods to breathe in the air and the scent of the trees, for the good it does you. It isn't a workout: you go for your health, at an easy pace.",
        example: ["週末は森林浴に出かけます。", "On weekends I go forest bathing."],
      },
    },
    {
      word: "小春日和",
      reading: "こはるびより",
      exampleReading: "きょうはこはるびよりで、うわぎがいらない。",
      chapter: 1,
      fr: {
        meaning: "douceur de fin d'automne",
        note: "Une journée douce et ensoleillée à la fin de l'automne ou au début de l'hiver. Malgré le caractère 春 (printemps), le mot ne s'emploie pas pour le printemps.",
        example: [
          "今日は小春日和で、上着がいらない。",
          "Il fait si doux aujourd'hui, pour une fin d'automne, qu'on n'a pas besoin de veste.",
        ],
      },
      en: {
        meaning: "mild late-autumn day",
        note: "A warm, sunny day in late autumn or early winter. Despite the character 春 (spring), the word is not used for spring itself.",
        example: [
          "今日は小春日和で、上着がいらない。",
          "It's so mild for late autumn today that you don't need a jacket.",
        ],
      },
    },
    {
      word: "木枯らし",
      reading: "こがらし",
      exampleReading: "こがらしがふいて、きゅうにさむくなった。",
      chapter: 1,
      fr: {
        meaning: "vent froid d'arrière-saison",
        note: "Le vent sec et froid qui souffle de la fin de l'automne au début de l'hiver et dépouille les arbres. « Bise » dit le froid, mais pas les feuilles qui tombent ni l'hiver qui arrive.",
        example: [
          "木枯らしが吹いて、急に寒くなった。",
          "Le vent d'hiver s'est levé et il a soudain fait froid.",
        ],
      },
      en: {
        meaning: "cold, leaf-stripping wind",
        note: "The cold, dry wind of late autumn and early winter that strips the trees bare. “Cold wind” misses the falling leaves and the sense of winter arriving.",
        example: [
          "木枯らしが吹いて、急に寒くなった。",
          "A wintry wind blew in and it suddenly got cold.",
        ],
      },
    },
    {
      word: "花吹雪",
      reading: "はなふぶき",
      exampleReading: "かぜがふくと、はなふぶきがまった。",
      chapter: 1,
      fr: {
        meaning: "tempête de pétales",
        note: "Des pétales de cerisier qui tombent si nombreux, portés par le vent, qu'on dirait de la neige.",
        example: [
          "風が吹くと、花吹雪が舞った。",
          "Un coup de vent, et les pétales se sont mis à tourbillonner comme de la neige.",
        ],
      },
      en: {
        meaning: "blizzard of petals",
        note: "Cherry petals falling so thickly on the wind that they look like snow.",
        example: [
          "風が吹くと、花吹雪が舞った。",
          "When the wind blew, petals swirled through the air like snow.",
        ],
      },
    },
    {
      word: "花冷え",
      reading: "はなびえ",
      exampleReading: "はなびえのよるだから、コートをきていこう。",
      chapter: 1,
      fr: {
        meaning: "froid du temps des cerisiers",
        note: "Le retour passager du froid au printemps, quand les cerisiers sont en fleur. Parler d'un « coup de froid » ferait disparaître les fleurs.",
        example: [
          "花冷えの夜だから、コートを着ていこう。",
          "Les cerisiers sont en fleur mais la nuit est froide : mettons un manteau.",
        ],
      },
      en: {
        meaning: "cherry-blossom-season chill",
        note: "A brief return of the cold in spring, while the cherry trees are in bloom. Call it a “cold snap” and the blossoms disappear.",
        example: [
          "花冷えの夜だから、コートを着ていこう。",
          "It's one of those chilly blossom-season nights, so let's wear coats.",
        ],
      },
    },
    {
      word: "夕涼み",
      reading: "ゆうすずみ",
      exampleReading: "ゆうすずみに、かわぞいをさんぽした。",
      chapter: 1,
      fr: {
        meaning: "prendre le frais, le soir",
        note: "Sortir ou s'installer dehors un soir d'été pour profiter de la fraîcheur. Le mot évoque aussitôt l'été et un moment sans hâte.",
        example: [
          "夕涼みに、川沿いを散歩した。",
          "Je me suis promené au bord de la rivière pour prendre le frais du soir.",
        ],
      },
      en: {
        meaning: "enjoying the evening cool",
        note: "Going out or sitting outside on a summer evening to enjoy the cooler air. The word instantly suggests summer and unhurried time.",
        example: [
          "夕涼みに、川沿いを散歩した。",
          "I took a walk along the river to enjoy the cool of the evening.",
        ],
      },
    },
    {
      word: "朧月",
      reading: "おぼろづき",
      exampleReading: "まどのそとにおぼろづきがうかんでいる。",
      chapter: 1,
      fr: {
        meaning: "lune voilée de printemps",
        note: "Une lune aux contours flous, comme derrière un voile de brume. En poésie, c'est une image du printemps, ce que « lune voilée » ne dit pas.",
        example: ["窓の外に朧月が浮かんでいる。", "Derrière la fenêtre flotte une lune voilée."],
      },
      en: {
        meaning: "hazy spring moon",
        note: "A moon with blurred edges, as if behind a veil of mist. In poetry it is an image of spring, which “hazy moon” alone does not tell you.",
        example: ["窓の外に朧月が浮かんでいる。", "A hazy moon hangs outside the window."],
      },
    },
    {
      word: "懐かしい",
      reading: "なつかしい",
      exampleReading: "このうた、なつかしいね。こうこうのころよくきいたよ。",
      chapter: 2,
      fr: {
        meaning: "qui rappelle de bons souvenirs",
        note: "Se dit d'une chose qui ramène un passé qu'on aime. « Nostalgique » sonne plus triste : 懐かしい s'accompagne souvent d'un sourire.",
        example: [
          "この歌、懐かしいね。高校のころよく聴いたよ。",
          "Ah, cette chanson, ça me rappelle des souvenirs ! Je l'écoutais souvent au lycée.",
        ],
      },
      en: {
        meaning: "bringing back fond memories",
        note: "Said of something that brings back a past you are fond of. “Nostalgic” can sound wistful, while 懐かしい often comes with a smile.",
        example: [
          "この歌、懐かしいね。高校のころよく聴いたよ。",
          "This song takes me back! I listened to it a lot in high school.",
        ],
      },
    },
    {
      word: "名残惜しい",
      reading: "なごりおしい",
      exampleReading: "なごりおしいけれど、そろそろかえります。",
      chapter: 2,
      fr: {
        meaning: "triste de se quitter",
        note: "Le regret qu'on éprouve quand un bon moment se termine et qu'on voudrait le prolonger. Il porte sur la séparation elle-même, pas sur une erreur.",
        example: [
          "名残惜しいけれど、そろそろ帰ります。",
          "J'aimerais rester encore, mais il est temps que je rentre.",
        ],
      },
      en: {
        meaning: "reluctant to part",
        note: "What you feel when a good time is ending and you wish it could last. The regret is about the parting itself, not about a mistake.",
        example: [
          "名残惜しいけれど、そろそろ帰ります。",
          "I wish I could stay, but I should be heading home.",
        ],
      },
    },
    {
      word: "切ない",
      reading: "せつない",
      exampleReading: "さいごのばめんがせつなくて、なみだがでた。",
      chapter: 2,
      fr: {
        meaning: "qui serre le cœur",
        note: "Une tristesse qui serre la poitrine, souvent mêlée de tendresse ou de désir. « Triste » est trop large : on le dit d'un amour impossible ou d'une chanson d'adieu.",
        example: [
          "最後の場面が切なくて、涙が出た。",
          "La dernière scène m'a serré le cœur, j'en ai pleuré.",
        ],
      },
      en: {
        meaning: "bittersweet, heart-wrenching",
        note: "A sadness that tightens the chest, often mixed with tenderness or longing. “Sad” is too broad: this is the word for an impossible love or a farewell song.",
        example: [
          "最後の場面が切なくて、涙が出た。",
          "The last scene was so heart-wrenching that I cried.",
        ],
      },
    },
    {
      word: "もどかしい",
      reading: "もどかしい",
      exampleReading: "いいたいことがうまくつたわらなくて、もどかしい。",
      chapter: 2,
      fr: {
        meaning: "frustrant, qui n'avance pas",
        note: "L'impatience et l'agacement qu'on ressent quand les choses n'avancent pas comme on le voudrait, ou que les mots ne viennent pas. « Frustrant » dit l'échec, もどかしい plutôt la lenteur.",
        example: [
          "言いたいことがうまく伝わらなくて、もどかしい。",
          "Je n'arrive pas à me faire comprendre, c'est frustrant.",
        ],
      },
      en: {
        meaning: "frustratingly slow or out of reach",
        note: "The impatience and irritation you feel when things won't move as you wish, or the words won't come. “Frustrating” suggests failure, もどかしい rather slowness.",
        example: [
          "言いたいことがうまく伝わらなくて、もどかしい。",
          "I can't quite get across what I mean, and it's frustrating.",
        ],
      },
    },
    {
      word: "微笑ましい",
      reading: "ほほえましい",
      exampleReading: "こどもたちがてをつないであるいていて、ほほえましい。",
      chapter: 2,
      fr: {
        meaning: "attendrissant, qui fait sourire",
        note: "Se dit d'une scène qui fait naître un sourire tendre chez celui qui la regarde. Le mot parle de la scène autant que du sourire.",
        example: [
          "子どもたちが手をつないで歩いていて、微笑ましい。",
          "Les enfants marchent main dans la main, c'est attendrissant.",
        ],
      },
      en: {
        meaning: "heartwarming, smile-inducing",
        note: "Said of a scene that brings a tender smile to whoever is watching. The word is as much about the smile as about the scene.",
        example: [
          "子どもたちが手をつないで歩いていて、微笑ましい。",
          "The children are walking along hand in hand. It makes you smile.",
        ],
      },
    },
    {
      word: "生きがい",
      reading: "いきがい",
      exampleReading: "まごのせいちょうが、そふのいきがいです。",
      chapter: 2,
      fr: {
        meaning: "ce qui donne envie de vivre",
        note: "Ce qui fait que la vie vaut la peine d'être vécue. « Raison de vivre » paraît solennel, alors qu'un 生きがい peut être modeste : un jardin, un loisir, un petit-enfant.",
        example: [
          "孫の成長が、祖父の生きがいです。",
          "Voir grandir ses petits-enfants, c'est ce qui fait vivre mon grand-père.",
        ],
      },
      en: {
        meaning: "what makes life worth living",
        note: "Whatever makes life feel worth living. “Purpose in life” sounds grand, but an 生きがい can be modest: a garden, a hobby, a grandchild.",
        example: [
          "孫の成長が、祖父の生きがいです。",
          "Watching his grandchildren grow up is what my grandfather lives for.",
        ],
      },
    },
    {
      word: "甘える",
      reading: "あまえる",
      exampleReading: "すえっこはあまえるのがじょうずだ。",
      chapter: 2,
      fr: {
        meaning: "se laisser choyer",
        note: "Compter sur l'affection de quelqu'un et se laisser gâter, comme un enfant avec ses parents. Selon le contexte, c'est tendre ou c'est un reproche.",
        example: [
          "末っ子は甘えるのが上手だ。",
          "Les petits derniers savent s'y prendre pour se faire dorloter.",
        ],
      },
      en: {
        meaning: "to lean on someone's affection",
        note: "To count on someone's affection and let them indulge you, as a child does with a parent. Depending on the context it is endearing or a reproach.",
        example: ["末っ子は甘えるのが上手だ。", "The youngest child knows just how to get babied."],
      },
    },
    {
      word: "心強い",
      reading: "こころづよい",
      exampleReading: "あなたがいてくれるとこころづよいです。",
      chapter: 2,
      fr: {
        meaning: "rassurant, qui donne du courage",
        note: "Le sentiment d'être rassuré parce qu'on peut compter sur quelqu'un ou quelque chose. « Rassurant » est proche, mais 心強い contient aussi l'idée de force (強い).",
        example: [
          "あなたがいてくれると心強いです。",
          "Avec vous à mes côtés, je me sens plus fort.",
        ],
      },
      en: {
        meaning: "reassuring, giving you strength",
        note: "Feeling reassured because you have someone or something to rely on. “Reassuring” comes close, but 心強い also carries the idea of strength (強い).",
        example: [
          "あなたがいてくれると心強いです。",
          "I feel so much more confident with you here.",
        ],
      },
    },
    {
      word: "侘び寂び",
      reading: "わびさび",
      exampleReading: "ふるいちゃしつに、わびさびをかんじた。",
      chapter: 3,
      fr: {
        meaning: "beauté simple et patinée",
        note: "Le goût de ce qui est simple, imparfait et marqué par le temps. Il réunit deux notions, 侘び (le calme et la simplicité) et 寂び (la patine), que beaucoup de Japonais peinent eux-mêmes à définir.",
        example: [
          "古い茶室に、侘び寂びを感じた。",
          "Dans ce vieux pavillon de thé, j'ai ressenti la beauté des choses simples et patinées.",
        ],
      },
      en: {
        meaning: "beauty in simplicity and age",
        note: "A taste for what is simple, imperfect and marked by time. It joins two notions, 侘び (quiet simplicity) and 寂び (patina), that many Japanese people find hard to define themselves.",
        example: [
          "古い茶室に、侘び寂びを感じた。",
          "In the old tea room, I felt the quiet beauty of simple, weathered things.",
        ],
      },
    },
    {
      word: "もののあわれ",
      reading: "もののあわれ",
      exampleReading: "ちっていくさくらに、もののあわれをかんじる。",
      chapter: 3,
      fr: {
        meaning: "émotion devant l'éphémère",
        note: "L'émotion profonde et un peu mélancolique que font naître les choses, surtout parce qu'elles passent. Ce terme littéraire est souvent associé au Dit du Genji.",
        example: [
          "散っていく桜に、もののあわれを感じる。",
          "Devant les fleurs de cerisier qui tombent, je suis ému par la fragilité des choses.",
        ],
      },
      en: {
        meaning: "poignancy of passing things",
        note: "The deep, slightly melancholy emotion that things stir in us, especially because they do not last. This literary term is often associated with The Tale of Genji.",
        example: [
          "散っていく桜に、もののあわれを感じる。",
          "Watching the cherry blossoms fall, I feel how poignant passing things are.",
        ],
      },
    },
    {
      word: "風情",
      reading: "ふぜい",
      exampleReading: "あめのきょうとにもふぜいがある。",
      chapter: 3,
      fr: {
        meaning: "charme, atmosphère d'un lieu",
        note: "Le charme discret qui se dégage d'un lieu, d'une saison ou d'une scène. « Charme » convient, mais le mot japonais suppose un certain raffinement et souvent une touche de saison.",
        example: ["雨の京都にも風情がある。", "Même sous la pluie, Kyoto a son charme."],
      },
      en: {
        meaning: "tasteful charm, atmosphere",
        note: "The quiet charm given off by a place, a season or a scene. “Charm” comes close, but the Japanese word implies a certain refinement and often a touch of the season.",
        example: ["雨の京都にも風情がある。", "Kyoto has a charm of its own even in the rain."],
      },
    },
    {
      word: "粋",
      reading: "いき",
      exampleReading: "いきなはからいに、みんながえがおになった。",
      chapter: 3,
      fr: {
        meaning: "chic sans effort",
        note: "Une élégance raffinée et décontractée. Elle vaut pour une tenue comme pour un geste : trop d'effort la fait disparaître.",
        example: [
          "粋な計らいに、みんなが笑顔になった。",
          "Cette délicate attention a fait sourire tout le monde.",
        ],
      },
      en: {
        meaning: "effortless, understated style",
        note: "A refined, relaxed elegance. It applies to a gesture as much as to clothes, and trying too hard ruins it.",
        example: [
          "粋な計らいに、みんなが笑顔になった。",
          "The thoughtful, stylish gesture made everyone smile.",
        ],
      },
    },
    {
      word: "渋い",
      reading: "しぶい",
      exampleReading: "そのおちゃわん、しぶくていいですね。",
      chapter: 3,
      fr: {
        meaning: "sobre, d'une élégance discrète",
        note: "Au sens propre, c'est le goût âpre d'un thé trop fort. Appliqué au style, c'est un compliment pour ce qui est sobre, mûr et sans éclat voyant.",
        example: ["そのお茶碗、渋くていいですね。", "Ce bol à thé est superbe, tout en sobriété."],
      },
      en: {
        meaning: "understated, quietly cool",
        note: "Literally, the astringent taste of tea that is too strong. Applied to style, it is a compliment for what is sober, mature and never flashy.",
        example: ["そのお茶碗、渋くていいですね。", "That tea bowl is lovely, so understated."],
      },
    },
    {
      word: "余韻",
      reading: "よいん",
      exampleReading: "えいがのよいんにひたりながら、えきまであるいた。",
      chapter: 3,
      fr: {
        meaning: "ce qui résonne encore après",
        note: "Au sens propre, le son qui reste quand la cloche s'est tue. Au figuré, l'émotion qui persiste après un film, un livre ou une rencontre.",
        example: [
          "映画の余韻に浸りながら、駅まで歩いた。",
          "J'ai marché jusqu'à la gare, encore habité par le film.",
        ],
      },
      en: {
        meaning: "lingering afterglow",
        note: "Literally, the sound that lingers after a bell has been struck. Figuratively, the feeling that stays with you after a film, a book or a meeting.",
        example: [
          "映画の余韻に浸りながら、駅まで歩いた。",
          "I walked to the station, still under the spell of the film.",
        ],
      },
    },
    {
      word: "間",
      reading: "ま",
      exampleReading: "かれははなしのまのとりかたがうまい。",
      chapter: 3,
      fr: {
        meaning: "silence ou vide qui compte",
        note: "L'intervalle entre deux sons, deux gestes ou deux objets. Loin d'être une absence, ce vide fait partie de l'œuvre ou de la conversation et lui donne son rythme.",
        example: [
          "彼は話の間の取り方がうまい。",
          "Il a le sens du silence quand il raconte quelque chose.",
        ],
      },
      en: {
        meaning: "meaningful pause or space",
        note: "The interval between two sounds, two gestures or two objects. Far from being an absence, it is part of the work or the conversation and gives it rhythm.",
        example: ["彼は話の間の取り方がうまい。", "He has a great sense of timing when he talks."],
      },
    },
    {
      word: "積ん読",
      reading: "つんどく",
      exampleReading: "またほんをかって、つんどくがふえた。",
      chapter: 4,
      fr: {
        meaning: "livres achetés, jamais lus",
        note: "Le fait d'acheter des livres et de les laisser s'empiler sans les lire. C'est un jeu de mots entre 積んでおく (laisser empilé) et des mots comme 音読 (lecture à voix haute), dit le plus souvent avec humour.",
        example: [
          "また本を買って、積ん読が増えた。",
          "J'ai encore acheté des livres, et ma pile à lire a grandi.",
        ],
      },
      en: {
        meaning: "buying books and not reading them",
        note: "Buying books and letting them pile up unread. It is a pun on 積んでおく (to leave piled up) and words like 音読 (reading aloud), usually said with a smile.",
        example: [
          "また本を買って、積ん読が増えた。",
          "I bought more books, and my unread pile has grown.",
        ],
      },
    },
    {
      word: "根回し",
      reading: "ねまわし",
      exampleReading: "かいぎのまえにねまわしをしておいた。",
      chapter: 4,
      fr: {
        meaning: "préparer le terrain en coulisses",
        note: "Consulter chacun en privé avant une décision, pour que l'accord soit déjà là le jour de la réunion. « Lobbying » est trop fort : c'est souvent une étape normale de la vie de bureau.",
        example: [
          "会議の前に根回しをしておいた。",
          "J'ai sondé tout le monde avant la réunion pour préparer le terrain.",
        ],
      },
      en: {
        meaning: "laying the groundwork behind the scenes",
        note: "Talking to people privately before a decision, so that agreement is already there when the meeting starts. “Lobbying” is too strong: it is often a normal step in office life.",
        example: [
          "会議の前に根回しをしておいた。",
          "I talked to everyone before the meeting to lay the groundwork.",
        ],
      },
    },
    {
      word: "お節介",
      reading: "おせっかい",
      exampleReading: "おせっかいかもしれないけど、かさをもっていったほうがいいよ。",
      chapter: 4,
      fr: {
        meaning: "aide que personne n'a demandée",
        note: "Se mêler des affaires des autres en voulant bien faire. Le mot garde les deux faces, l'indiscrétion et la gentillesse, là où « ingérence » ne garde que la première.",
        example: [
          "お節介かもしれないけど、傘を持っていったほうがいいよ。",
          "Je me mêle peut-être de ce qui ne me regarde pas, mais tu devrais prendre un parapluie.",
        ],
      },
      en: {
        meaning: "unasked-for, well-meant help",
        note: "Getting involved in other people's business while meaning well. The word keeps both sides, the nosiness and the kindness, where “meddling” keeps mostly the first.",
        example: [
          "お節介かもしれないけど、傘を持っていったほうがいいよ。",
          "Maybe it's none of my business, but you should take an umbrella.",
        ],
      },
    },
    {
      word: "もったいない",
      reading: "もったいない",
      exampleReading: "まだつかえるのに、すてるのはもったいない。",
      chapter: 4,
      fr: {
        meaning: "quel gâchis !",
        note: "Le regret de voir perdre une chose qui a encore de la valeur : de la nourriture, un objet, du temps, un talent. On le dit aussi, par modestie, d'un honneur qu'on juge trop grand pour soi.",
        example: [
          "まだ使えるのに、捨てるのはもったいない。",
          "Ça marche encore, ce serait du gâchis de le jeter.",
        ],
      },
      en: {
        meaning: "what a waste",
        note: "Regret at seeing something of value go to waste: food, an object, time, a talent. It is also said, out of modesty, of an honor you feel is too good for you.",
        example: [
          "まだ使えるのに、捨てるのはもったいない。",
          "It still works. It would be a waste to throw it away.",
        ],
      },
    },
    {
      word: "遠慮",
      reading: "えんりょ",
      exampleReading: "えんりょしないで、たくさんたべてね。",
      chapter: 4,
      fr: {
        meaning: "retenue par égard pour autrui",
        note: "Se retenir de demander, d'accepter ou d'agir pour ne pas gêner les autres. « Réserve » évoque un trait de caractère, 遠慮 une attention portée à l'autre.",
        example: ["遠慮しないで、たくさん食べてね。", "Ne te gêne pas, mange autant que tu veux."],
      },
      en: {
        meaning: "holding back out of consideration",
        note: "Refraining from asking, accepting or acting so as not to trouble others. “Reserve” suggests a personality trait, while 遠慮 is about consideration for the other person.",
        example: ["遠慮しないで、たくさん食べてね。", "Don't be shy, eat as much as you like."],
      },
    },
    {
      word: "猫舌",
      reading: "ねこじた",
      exampleReading: "ねこじたなので、あついおちゃはすこしさましてのみます。",
      chapter: 4,
      fr: {
        meaning: "qui ne supporte pas le brûlant",
        note: "Littéralement « langue de chat » : se dit de quelqu'un qui ne peut ni manger ni boire très chaud. En français, il faut toute une phrase, et la langue de chat est un biscuit.",
        example: [
          "猫舌なので、熱いお茶は少し冷まして飲みます。",
          "Je ne supporte pas ce qui est brûlant, alors je laisse un peu refroidir mon thé.",
        ],
      },
      en: {
        meaning: "unable to handle hot food",
        note: "Literally “cat tongue”: said of someone who can't eat or drink anything very hot. English needs a full sentence to say it.",
        example: [
          "猫舌なので、熱いお茶は少し冷まして飲みます。",
          "I can't handle very hot drinks, so I let my tea cool a little first.",
        ],
      },
    },
    {
      word: "口寂しい",
      reading: "くちさびしい",
      exampleReading: "くちさびしくて、ついおかしにてがのびる。",
      chapter: 4,
      fr: {
        meaning: "envie de grignoter sans faim",
        note: "Littéralement « avoir la bouche qui se sent seule » : l'envie d'avoir quelque chose en bouche, sans avoir vraiment faim. On le dit aussi quand on arrête de fumer.",
        example: [
          "口寂しくて、ついお菓子に手が伸びる。",
          "J'ai envie de grignoter, et ma main part toute seule vers les gâteaux.",
        ],
      },
      en: {
        meaning: "wanting to nibble, not hungry",
        note: "Literally “lonely-mouthed”: the urge to have something in your mouth when you aren't really hungry. People also say it when they quit smoking.",
        example: [
          "口寂しくて、ついお菓子に手が伸びる。",
          "I feel like nibbling on something, and I find myself reaching for the sweets.",
        ],
      },
    },
    {
      word: "食わず嫌い",
      reading: "くわずぎらい",
      exampleReading: "なっとうはくわずぎらいだったけど、たべてみたらおいしかった。",
      chapter: 4,
      fr: {
        meaning: "ne pas aimer sans avoir goûté",
        note: "Détester un aliment sans l'avoir jamais goûté. Le mot s'étend à tout ce qu'on rejette d'avance : un genre de musique, un auteur, un sport.",
        example: [
          "納豆は食わず嫌いだったけど、食べてみたらおいしかった。",
          "Je n'aimais pas le nattō sans l'avoir jamais goûté, mais en fait c'était bon.",
        ],
      },
      en: {
        meaning: "disliking something without trying it",
        note: "Disliking a food you have never tasted. The word extends to anything you reject in advance: a style of music, an author, a sport.",
        example: [
          "納豆は食わず嫌いだったけど、食べてみたらおいしかった。",
          "I had decided I hated natto without ever trying it, but when I did, it was good.",
        ],
      },
    },
  ],
};
