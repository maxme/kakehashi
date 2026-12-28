import type { Theme } from "./types";

export const theme: Theme = {
  slug: "proverbs",
  heading: "ことわざ",
  title: { fr: "Proverbes", en: "Proverbs" },
  description: {
    fr: "De courtes phrases de sagesse populaire, à lire et à comprendre.",
    en: "Short sayings of popular wisdom, to read and understand.",
  },
  intro: {
    fr: "Des singes, des pierres, des chats et des faucons : de petites phrases que les Japonais citent pour consoler, conseiller ou taquiner.",
    en: "Monkeys, stones, cats and hawks: little sayings that Japanese people quote to comfort, advise or tease.",
  },
  chapters: [
    {
      id: 1,
      title: { fr: "Persévérer", en: "Perseverance" },
      intro: {
        fr: "Tomber, recommencer, avancer pas à pas.",
        en: "Falling, starting again, moving forward step by step.",
      },
    },
    {
      id: 2,
      title: { fr: "Amitié et travail", en: "Friendship and work" },
      intro: {
        fr: "Ce qui unit les gens, et ce qui fait le travail bien fait.",
        en: "What brings people together, and what makes for good work.",
      },
    },
    {
      id: 3,
      title: { fr: "Temps et argent", en: "Time and money" },
      intro: {
        fr: "Le temps qui file, l'argent qu'on perd, l'occasion à saisir.",
        en: "Time that flies, money that slips away, chances to seize.",
      },
    },
    {
      id: 4,
      title: { fr: "Attitudes", en: "Attitudes" },
      intro: {
        fr: "Se taire, demander, rester modeste : des conseils de conduite.",
        en: "Keeping quiet, asking, staying modest: advice on how to behave.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "七転び八起き",
      reading: "ななころびやおき",
      exampleReading: "じんせいはななころびやおきだよ。",
      chapter: 1,
      fr: {
        meaning: "tomber et toujours se relever",
        note: "Mot à mot : « sept chutes, huit relevées ». Se dit pour encourager quelqu'un à ne pas abandonner après un échec.",
        example: ["人生は七転び八起きだよ。", "Dans la vie, on tombe et on se relève."],
      },
      en: {
        meaning: "fall down and always get back up",
        note: "Literally “seven falls, eight rises”. Said to encourage someone not to give up after a failure.",
        example: ["人生は七転び八起きだよ。", "In life, you fall down and you get back up."],
      },
    },
    {
      word: "石の上にも三年",
      reading: "いしのうえにもさんねん",
      exampleReading: "いしのうえにもさんねんだから、もうすこしつづけてみよう。",
      chapter: 1,
      fr: {
        meaning: "la patience finit par payer",
        note: "Mot à mot : « même sur une pierre, trois ans ». Se dit surtout à quelqu'un qui débute et trouve la situation dure : tenir bon finit par donner des résultats.",
        example: [
          "石の上にも三年だから、もう少し続けてみよう。",
          "La patience finit par payer, alors continuons encore un peu.",
        ],
      },
      en: {
        meaning: "patience pays off in the end",
        note: "Literally “even on a stone, three years”. Often said to someone who is just starting out and finding it hard: holding on brings results in the end.",
        example: [
          "石の上にも三年だから、もう少し続けてみよう。",
          "Patience pays off, so let's keep going a little longer.",
        ],
      },
    },
    {
      word: "継続は力なり",
      reading: "けいぞくはちからなり",
      exampleReading: "まいにちじゅっぷんだけでも、けいぞくはちからなり。",
      chapter: 1,
      fr: {
        meaning: "la régularité fait la force",
        note: "S'emploie pour l'étude, le sport ou la musique. Un petit effort répété compte plus qu'un grand effort isolé.",
        example: [
          "毎日十分だけでも、継続は力なり。",
          "Même dix minutes par jour : c'est la régularité qui paie.",
        ],
      },
      en: {
        meaning: "persistence is power",
        note: "Used for studying, sport or music. A small effort repeated counts for more than one big push.",
        example: [
          "毎日十分だけでも、継続は力なり。",
          "Even just ten minutes a day: persistence is power.",
        ],
      },
    },
    {
      word: "千里の道も一歩から",
      reading: "せんりのみちもいっぽから",
      exampleReading: "せんりのみちもいっぽから。まずいちページよもう。",
      chapter: 1,
      fr: {
        meaning: "tout voyage commence par un pas",
        note: "Le 里 (ri) est une ancienne unité de distance. Se dit devant un projet qui paraît immense, pour inviter à commencer petit.",
        example: [
          "千里の道も一歩から。まず一ページ読もう。",
          "Tout voyage commence par un pas. Lisons d'abord une page.",
        ],
      },
      en: {
        meaning: "every journey begins with one step",
        note: "The 里 (ri) is an old unit of distance. Said when a project looks huge, to invite someone to start small.",
        example: [
          "千里の道も一歩から。まず一ページ読もう。",
          "Every journey begins with a single step. Let's read one page first.",
        ],
      },
    },
    {
      word: "塵も積もれば山となる",
      reading: "ちりもつもればやまとなる",
      exampleReading: "まいにちひゃくえんのちょきんでも、ちりもつもればやまとなる。",
      chapter: 1,
      fr: {
        meaning: "les petits ruisseaux font les grandes rivières",
        note: "Mot à mot : « même la poussière, accumulée, devient une montagne ». Vaut pour les économies et les efforts, mais aussi pour les petites dépenses qui s'additionnent.",
        example: [
          "毎日百円の貯金でも、塵も積もれば山となる。",
          "Même en épargnant cent yens par jour, les petits ruisseaux font les grandes rivières.",
        ],
      },
      en: {
        meaning: "many a little makes a mickle",
        note: "Literally “even dust, piled up, becomes a mountain”. Applies to savings and effort, but also to small expenses that add up.",
        example: [
          "毎日百円の貯金でも、塵も積もれば山となる。",
          "Even if you only save a hundred yen a day, it all adds up.",
        ],
      },
    },
    {
      word: "急がば回れ",
      reading: "いそがばまわれ",
      exampleReading: "いそがばまわれ。ちかみちより、いつものみちでいこう。",
      chapter: 1,
      fr: {
        meaning: "qui veut aller vite prend son temps",
        note: "Mot à mot : « si tu es pressé, fais un détour ». Une méthode sûre, même plus longue, fait souvent gagner du temps.",
        example: [
          "急がば回れ。近道より、いつもの道で行こう。",
          "Ne confondons pas vitesse et précipitation. Prenons la route habituelle plutôt que le raccourci.",
        ],
      },
      en: {
        meaning: "more haste, less speed",
        note: "Literally “if you are in a hurry, take the long way round”. A safe method, even a longer one, often saves time.",
        example: [
          "急がば回れ。近道より、いつもの道で行こう。",
          "More haste, less speed. Let's take our usual road instead of the shortcut.",
        ],
      },
    },
    {
      word: "猿も木から落ちる",
      reading: "さるもきからおちる",
      exampleReading: "さるもきからおちる。だれにでもしっぱいはあるよね。",
      chapter: 1,
      fr: {
        meaning: "même les meilleurs se trompent",
        note: "Mot à mot : « même les singes tombent des arbres ». Se dit quand une personne douée rate quelque chose ; à éviter face à un supérieur, qu'on comparerait à un singe.",
        example: [
          "猿も木から落ちる。誰にでも失敗はあるよね。",
          "Même les meilleurs se trompent. Ça arrive à tout le monde.",
        ],
      },
      en: {
        meaning: "even experts make mistakes",
        note: "Literally “even monkeys fall from trees”. Said when a skilled person slips up; best avoided with a superior, since it compares them to a monkey.",
        example: [
          "猿も木から落ちる。誰にでも失敗はあるよね。",
          "Even experts make mistakes. It happens to everyone.",
        ],
      },
    },
    {
      word: "失敗は成功のもと",
      reading: "しっぱいはせいこうのもと",
      exampleReading: "しっぱいはせいこうのもとだから、きにしないで。",
      chapter: 1,
      fr: {
        meaning: "on apprend de ses erreurs",
        note: "Mot à mot : « l'échec est la source de la réussite ». Se dit pour consoler quelqu'un, en l'invitant à comprendre ce qui n'a pas marché.",
        example: [
          "失敗は成功のもとだから、気にしないで。",
          "C'est en se trompant qu'on apprend, ne t'en fais pas.",
        ],
      },
      en: {
        meaning: "failure is a stepping stone to success",
        note: "Literally “failure is the source of success”. Said to comfort someone, while inviting them to learn from what went wrong.",
        example: [
          "失敗は成功のもとだから、気にしないで。",
          "Failure is a stepping stone to success, so don't worry about it.",
        ],
      },
    },
    {
      word: "雨降って地固まる",
      reading: "あめふってじかたまる",
      exampleReading: "けんかのあと、ふたりはもっとなかよくなった。あめふってじかたまるだね。",
      chapter: 2,
      fr: {
        meaning: "l'épreuve renforce les liens",
        note: "Mot à mot : « après la pluie, le sol durcit ». Se dit quand une dispute ou un problème laisse une relation plus solide qu'avant.",
        example: [
          "けんかの後、二人はもっと仲良くなった。雨降って地固まるだね。",
          "Après leur dispute, ils se sont encore rapprochés. Comme quoi, l'épreuve renforce les liens.",
        ],
      },
      en: {
        meaning: "adversity makes the foundations stronger",
        note: "Literally “after rain, the ground hardens”. Said when a quarrel or a problem leaves a relationship stronger than before.",
        example: [
          "けんかの後、二人はもっと仲良くなった。雨降って地固まるだね。",
          "After their fight, the two of them grew even closer. Sometimes a storm makes things stronger.",
        ],
      },
    },
    {
      word: "類は友を呼ぶ",
      reading: "るいはともをよぶ",
      exampleReading: "みんなねこずきだね。るいはともをよぶんだ。",
      chapter: 2,
      fr: {
        meaning: "qui se ressemble s'assemble",
        note: "Se dit d'amis qui ont les mêmes goûts ou le même caractère. Le ton peut être amusé ou un peu moqueur.",
        example: [
          "みんな猫好きだね。類は友を呼ぶんだ。",
          "Vous aimez tous les chats, dites donc. Qui se ressemble s'assemble.",
        ],
      },
      en: {
        meaning: "birds of a feather flock together",
        note: "Said of friends who share the same tastes or character. The tone can be amused or slightly teasing.",
        example: [
          "みんな猫好きだね。類は友を呼ぶんだ。",
          "You all love cats, don't you? Birds of a feather flock together.",
        ],
      },
    },
    {
      word: "親しき仲にも礼儀あり",
      reading: "したしきなかにもれいぎあり",
      exampleReading: "したしきなかにもれいぎあり。ともだちにも「ありがとう」といおう。",
      chapter: 2,
      fr: {
        meaning: "la politesse compte même entre amis",
        note: "Rappelle qu'être proche de quelqu'un ne dispense pas de respect. Se dit quand un ami ou un parent prend trop de libertés.",
        example: [
          "親しき仲にも礼儀あり。友達にも「ありがとう」と言おう。",
          "La politesse compte même entre amis. Disons « merci » à nos amis aussi.",
        ],
      },
      en: {
        meaning: "good manners matter even between friends",
        note: "A reminder that being close to someone is no excuse for a lack of respect. Said when a friend or relative takes too many liberties.",
        example: [
          "親しき仲にも礼儀あり。友達にも「ありがとう」と言おう。",
          "Good manners matter even between friends. Let's say “thank you” to our friends too.",
        ],
      },
    },
    {
      word: "情けは人のためならず",
      reading: "なさけはひとのためならず",
      exampleReading: "なさけはひとのためならず。こまっているひとをたすけよう。",
      chapter: 2,
      fr: {
        meaning: "un bienfait n'est jamais perdu",
        note: "La gentillesse n'aide pas que les autres : elle finit par nous revenir. Beaucoup de Japonais le comprennent à tort comme « aider quelqu'un ne lui rend pas service ».",
        example: [
          "情けは人のためならず。困っている人を助けよう。",
          "Un bienfait n'est jamais perdu. Aidons ceux qui sont en difficulté.",
        ],
      },
      en: {
        meaning: "one good turn deserves another",
        note: "Kindness is not only for others: it comes back to you in the end. Many Japanese people misread it as “helping someone does them no good”.",
        example: [
          "情けは人のためならず。困っている人を助けよう。",
          "Kindness comes back to you. Let's help people in need.",
        ],
      },
    },
    {
      word: "三人寄れば文殊の知恵",
      reading: "さんにんよればもんじゅのちえ",
      exampleReading: "いっしょにかんがえよう。さんにんよればもんじゅのちえだよ。",
      chapter: 2,
      fr: {
        meaning: "à plusieurs, on trouve mieux",
        note: "文殊 (Monju) est le bodhisattva de la sagesse : à trois, des gens ordinaires peuvent avoir une idée digne de lui. Se dit pour proposer de réfléchir ensemble.",
        example: [
          "一緒に考えよう。三人寄れば文殊の知恵だよ。",
          "Réfléchissons ensemble. À plusieurs, on trouve toujours mieux.",
        ],
      },
      en: {
        meaning: "two heads are better than one",
        note: "文殊 (Monju) is the bodhisattva of wisdom: three ordinary people together can have an idea worthy of him. Said to suggest thinking something through together.",
        example: [
          "一緒に考えよう。三人寄れば文殊の知恵だよ。",
          "Let's think about it together. Two heads are better than one.",
        ],
      },
    },
    {
      word: "好きこそものの上手なれ",
      reading: "すきこそもののじょうずなれ",
      exampleReading:
        "かのじょはまいにちたのしそうにえをかいている。すきこそもののじょうずなれだね。",
      chapter: 2,
      fr: {
        meaning: "on réussit bien ce qu'on aime",
        note: "Quand on aime une activité, on s'y applique et on progresse vite. Se dit souvent pour les loisirs, l'art ou les études.",
        example: [
          "彼女は毎日楽しそうに絵を描いている。好きこそものの上手なれだね。",
          "Elle dessine tous les jours avec plaisir. On réussit bien ce qu'on aime.",
        ],
      },
      en: {
        meaning: "you do well what you love",
        note: "When you enjoy something, you put your heart into it and improve quickly. Often said about hobbies, art or studies.",
        example: [
          "彼女は毎日楽しそうに絵を描いている。好きこそものの上手なれだね。",
          "She enjoys drawing every day. You do well at what you love.",
        ],
      },
    },
    {
      word: "餅は餅屋",
      reading: "もちはもちや",
      exampleReading: "しゅうりはプロにたのもう。もちはもちやだ。",
      chapter: 2,
      fr: {
        meaning: "à chacun son métier",
        note: "Mot à mot : « pour les mochi, le marchand de mochi ». Se dit pour conseiller de confier une tâche à un spécialiste.",
        example: [
          "修理はプロに頼もう。餅は餅屋だ。",
          "Pour la réparation, faisons appel à un pro. À chacun son métier.",
        ],
      },
      en: {
        meaning: "leave it to the experts",
        note: "Literally “for mochi, the mochi maker”. Said to advise leaving a job to a specialist.",
        example: [
          "修理はプロに頼もう。餅は餅屋だ。",
          "Let's get a pro to do the repair. It's best left to the experts.",
        ],
      },
    },
    {
      word: "石橋を叩いて渡る",
      reading: "いしばしをたたいてわたる",
      exampleReading: "ぶちょうはいしばしをたたいてわたるひとだ。",
      chapter: 2,
      fr: {
        meaning: "être d'une extrême prudence",
        note: "Mot à mot : « frapper un pont de pierre avant de le traverser ». Peut être un compliment, ou une pique envers quelqu'un de trop prudent.",
        example: [
          "部長は石橋を叩いて渡る人だ。",
          "Le chef de service est quelqu'un d'extrêmement prudent.",
        ],
      },
      en: {
        meaning: "to be extremely cautious",
        note: "Literally “to tap a stone bridge before crossing it”. It can be a compliment, or a dig at someone who is overly careful.",
        example: [
          "部長は石橋を叩いて渡る人だ。",
          "Our department manager is an extremely cautious person.",
        ],
      },
    },
    {
      word: "時は金なり",
      reading: "ときはかねなり",
      exampleReading: "ときはかねなり。はやくはじめましょう。",
      chapter: 3,
      fr: {
        meaning: "le temps, c'est de l'argent",
        note: "Le temps est aussi précieux que l'argent, il ne faut pas le gaspiller. S'emploie comme en français, souvent dans le travail.",
        example: [
          "時は金なり。早く始めましょう。",
          "Le temps, c'est de l'argent. Commençons vite.",
        ],
      },
      en: {
        meaning: "time is money",
        note: "Time is as precious as money and should not be wasted. Used just as in English, often at work.",
        example: ["時は金なり。早く始めましょう。", "Time is money. Let's get started."],
      },
    },
    {
      word: "早起きは三文の徳",
      reading: "はやおきはさんもんのとく",
      exampleReading: "はやおきはさんもんのとく。あさのさんぽはきもちがいい。",
      chapter: 3,
      fr: {
        meaning: "l'avenir appartient aux lève-tôt",
        note: "Le 文 (mon) est une ancienne pièce de faible valeur : se lever tôt rapporte toujours un petit quelque chose. Le dernier mot s'écrit aussi 得, « gain ».",
        example: [
          "早起きは三文の徳。朝の散歩は気持ちがいい。",
          "Se lever tôt a du bon. La promenade du matin est si agréable.",
        ],
      },
      en: {
        meaning: "the early bird catches the worm",
        note: "The 文 (mon) is an old coin of little value: getting up early always brings some small gain. The last word is also written 得, “profit”.",
        example: [
          "早起きは三文の徳。朝の散歩は気持ちがいい。",
          "It pays to get up early. A morning walk feels great.",
        ],
      },
    },
    {
      word: "光陰矢の如し",
      reading: "こういんやのごとし",
      exampleReading: "もうそつぎょうか。こういんやのごとしだね。",
      chapter: 3,
      fr: {
        meaning: "le temps passe comme une flèche",
        note: "光陰 désigne le temps qui passe. L'expression est littéraire ; on la trouve surtout à l'écrit et dans les discours, par exemple à une remise de diplômes.",
        example: [
          "もう卒業か。光陰矢の如しだね。",
          "Déjà la remise des diplômes ? Comme le temps passe vite.",
        ],
      },
      en: {
        meaning: "time flies like an arrow",
        note: "光陰 means the passing of time. The phrase is literary, found mostly in writing and in speeches, for instance at a graduation.",
        example: ["もう卒業か。光陰矢の如しだね。", "Graduation already? Time really does fly."],
      },
    },
    {
      word: "思い立ったが吉日",
      reading: "おもいたったがきちじつ",
      exampleReading: "おもいたったがきちじつ。きょうからにほんごをべんきょうしよう。",
      chapter: 3,
      fr: {
        meaning: "le meilleur moment, c'est maintenant",
        note: "吉日 est un jour de chance : le bon jour pour se lancer est celui où l'idée vient. Se dit pour démarrer un projet sans attendre.",
        example: [
          "思い立ったが吉日。今日から日本語を勉強しよう。",
          "Le meilleur moment, c'est maintenant. Mettons-nous au japonais dès aujourd'hui.",
        ],
      },
      en: {
        meaning: "there's no time like the present",
        note: "吉日 is a lucky day: the right day to start is the day you have the idea. Said when starting a project without delay.",
        example: [
          "思い立ったが吉日。今日から日本語を勉強しよう。",
          "There's no time like the present. Let's start studying Japanese today.",
        ],
      },
    },
    {
      word: "善は急げ",
      reading: "ぜんはいそげ",
      exampleReading: "ぜんはいそげ。すぐにでんわしよう。",
      chapter: 3,
      fr: {
        meaning: "une bonne idée n'attend pas",
        note: "Quand une chose est bonne à faire, il faut la faire tout de suite. Se dit pour passer à l'action avant d'hésiter.",
        example: [
          "善は急げ。すぐに電話しよう。",
          "Une bonne idée n'attend pas. Appelons tout de suite.",
        ],
      },
      en: {
        meaning: "strike while the iron is hot",
        note: "If something is worth doing, do it right away. Said to get moving before doubts set in.",
        example: ["善は急げ。すぐに電話しよう。", "No sense in waiting. Let's call right away."],
      },
    },
    {
      word: "後悔先に立たず",
      reading: "こうかいさきにたたず",
      exampleReading: "こうかいさきにたたず。ちゃんとじゅんびしておこう。",
      chapter: 3,
      fr: {
        meaning: "les regrets viennent toujours trop tard",
        note: "Une fois la chose faite, regretter ne change rien. Se dit après une erreur, ou avant, pour inviter à la prudence.",
        example: [
          "後悔先に立たず。ちゃんと準備しておこう。",
          "Les regrets viennent toujours trop tard. Préparons-nous bien.",
        ],
      },
      en: {
        meaning: "it's no use crying over spilt milk",
        note: "Once something is done, regret changes nothing. Said after a mistake, or beforehand as a warning to be careful.",
        example: [
          "後悔先に立たず。ちゃんと準備しておこう。",
          "Regret always comes too late. Let's prepare properly.",
        ],
      },
    },
    {
      word: "安物買いの銭失い",
      reading: "やすものがいのぜにうしない",
      exampleReading: "やすいかさがすぐこわれた。やすものがいのぜにうしないだ。",
      chapter: 3,
      fr: {
        meaning: "le bon marché coûte cher",
        note: "Un objet pas cher mais de mauvaise qualité doit vite être remplacé, et on y perd. Se dit souvent de ses propres achats, avec regret.",
        example: [
          "安い傘がすぐ壊れた。安物買いの銭失いだ。",
          "Mon parapluie pas cher s'est cassé tout de suite. Le bon marché coûte cher.",
        ],
      },
      en: {
        meaning: "buy cheap, pay twice",
        note: "Something cheap but badly made soon needs replacing, so you lose out. Often said ruefully about one's own purchases.",
        example: [
          "安い傘がすぐ壊れた。安物買いの銭失いだ。",
          "My cheap umbrella broke right away. Buy cheap, pay twice.",
        ],
      },
    },
    {
      word: "花より団子",
      reading: "はなよりだんご",
      exampleReading: "おとうとはさくらをみないでたべてばかり。はなよりだんごだね。",
      chapter: 3,
      fr: {
        meaning: "préférer l'utile au beau",
        note: "Mot à mot : « les boulettes plutôt que les fleurs ». L'image vient de la contemplation des cerisiers ; se dit avec humour de quelqu'un qui pense d'abord à manger.",
        example: [
          "弟は桜を見ないで食べてばかり。花より団子だね。",
          "Mon petit frère ne regarde pas les cerisiers, il ne fait que manger. Le ventre avant les fleurs !",
        ],
      },
      en: {
        meaning: "substance over style",
        note: "Literally “dumplings rather than flowers”. The image is that of cherry blossom viewing; said with humour of someone who thinks of food first.",
        example: [
          "弟は桜を見ないで食べてばかり。花より団子だね。",
          "My little brother isn't looking at the cherry blossoms, he's just eating. Food before flowers!",
        ],
      },
    },
    {
      word: "猫に小判",
      reading: "ねこにこばん",
      exampleReading: "ちちにたかいワインをあげても、ねこにこばんだ。",
      chapter: 4,
      fr: {
        meaning: "de la confiture aux cochons",
        note: "Le 小判 (koban) est une ancienne pièce d'or, inutile à un chat. Se dit quand on donne une chose de valeur à quelqu'un qui ne sait pas l'apprécier ; plutôt moqueur.",
        example: [
          "父に高いワインをあげても、猫に小判だ。",
          "Offrir du bon vin à mon père, c'est donner de la confiture aux cochons.",
        ],
      },
      en: {
        meaning: "pearls before swine",
        note: "The 小判 (koban) is an old gold coin, of no use to a cat. Said when something valuable goes to someone who cannot appreciate it; rather mocking.",
        example: [
          "父に高いワインをあげても、猫に小判だ。",
          "Giving my father expensive wine is casting pearls before swine.",
        ],
      },
    },
    {
      word: "能ある鷹は爪を隠す",
      reading: "のうあるたかはつめをかくす",
      exampleReading: "かれ、ピアノもひけるの？のうあるたかはつめをかくすだね。",
      chapter: 4,
      fr: {
        meaning: "le vrai talent reste discret",
        note: "Mot à mot : « le faucon habile cache ses griffes ». Se dit avec admiration quand on découvre le talent caché d'une personne modeste.",
        example: [
          "彼、ピアノも弾けるの？能ある鷹は爪を隠すだね。",
          "Il sait aussi jouer du piano ? Le vrai talent reste discret.",
        ],
      },
      en: {
        meaning: "truly talented people don't show off",
        note: "Literally “the skilled hawk hides its talons”. Said with admiration on discovering a modest person's hidden talent.",
        example: [
          "彼、ピアノも弾けるの？能ある鷹は爪を隠すだね。",
          "He can play the piano too? Truly talented people don't show off.",
        ],
      },
    },
    {
      word: "聞くは一時の恥、聞かぬは一生の恥",
      reading: "きくはいっときのはじ、きかぬはいっしょうのはじ",
      exampleReading:
        "せんせいにしつもんしよう。きくはいっときのはじ、きかぬはいっしょうのはじだ。",
      chapter: 4,
      fr: {
        meaning: "mieux vaut demander que rester ignorant",
        note: "Demander fait honte un instant, ne pas demander fait honte toute la vie. Se dit pour encourager quelqu'un à poser sa question ; on cite souvent la première moitié seule.",
        example: [
          "先生に質問しよう。聞くは一時の恥、聞かぬは一生の恥だ。",
          "Posons la question au professeur. Mieux vaut demander que rester ignorant.",
        ],
      },
      en: {
        meaning: "better to ask than stay ignorant",
        note: "Asking is embarrassing for a moment, not asking is embarrassing for life. Said to encourage someone to ask their question; often only the first half is quoted.",
        example: [
          "先生に質問しよう。聞くは一時の恥、聞かぬは一生の恥だ。",
          "Let's ask the teacher. Better to ask than to stay ignorant.",
        ],
      },
    },
    {
      word: "嘘つきは泥棒の始まり",
      reading: "うそつきはどろぼうのはじまり",
      exampleReading: "しょうじきにはなしなさい。うそつきはどろぼうのはじまりだよ。",
      chapter: 4,
      fr: {
        meaning: "qui ment finira par voler",
        note: "Mot à mot : « le menteur est un voleur qui débute ». Se dit surtout aux enfants pour leur apprendre à ne pas mentir ; proche de « qui vole un œuf vole un bœuf ».",
        example: [
          "正直に話しなさい。嘘つきは泥棒の始まりだよ。",
          "Dis la vérité. On commence par mentir, on finit par voler.",
        ],
      },
      en: {
        meaning: "lying leads to stealing",
        note: "Literally “being a liar is the start of being a thief”. Mostly said to children to teach them not to lie.",
        example: [
          "正直に話しなさい。嘘つきは泥棒の始まりだよ。",
          "Tell the truth. Lying is the first step to stealing.",
        ],
      },
    },
    {
      word: "口は災いの元",
      reading: "くちはわざわいのもと",
      exampleReading: "くちはわざわいのもとだから、よけいなことはいわないで。",
      chapter: 4,
      fr: {
        meaning: "trop parler peut nuire",
        note: "Une parole imprudente peut causer des ennuis. Se dit en conseil, ou à soi-même après une gaffe.",
        example: [
          "口は災いの元だから、余計なことは言わないで。",
          "Trop parler peut nuire, alors ne dis rien d'inutile.",
        ],
      },
      en: {
        meaning: "loose lips sink ships",
        note: "A careless word can cause trouble. Said as advice, or to oneself after putting one's foot in it.",
        example: [
          "口は災いの元だから、余計なことは言わないで。",
          "Careless words cause trouble, so don't say more than you need to.",
        ],
      },
    },
    {
      word: "出る杭は打たれる",
      reading: "でるくいはうたれる",
      exampleReading: "でるくいはうたれるというけど、わたしはいけんをいいたい。",
      chapter: 4,
      fr: {
        meaning: "qui se distingue s'attire des critiques",
        note: "Mot à mot : « le pieu qui dépasse se fait enfoncer ». Se dit de la pression du groupe sur ceux qui réussissent trop ou sortent du rang.",
        example: [
          "出る杭は打たれると言うけど、私は意見を言いたい。",
          "On dit que ceux qui se distinguent s'attirent des critiques, mais moi, je veux donner mon avis.",
        ],
      },
      en: {
        meaning: "the nail that sticks out gets hammered",
        note: "Literally “the stake that sticks out gets hammered down”. Said of group pressure on those who do too well or step out of line.",
        example: [
          "出る杭は打たれると言うけど、私は意見を言いたい。",
          "They say the nail that sticks out gets hammered down, but I want to speak my mind.",
        ],
      },
    },
    {
      word: "井の中の蛙大海を知らず",
      reading: "いのなかのかわずたいかいをしらず",
      exampleReading: "いのなかのかわずたいかいをしらず。もっとひろいせかいをみたい。",
      chapter: 4,
      fr: {
        meaning: "avoir une vision étroite du monde",
        note: "Mot à mot : « la grenouille au fond du puits ne connaît pas l'océan ». Se dit de quelqu'un qui juge tout d'après son petit monde ; on abrège souvent en 井の中の蛙.",
        example: [
          "井の中の蛙大海を知らず。もっと広い世界を見たい。",
          "La grenouille du puits ne connaît pas l'océan. Je veux voir un monde plus vaste.",
        ],
      },
      en: {
        meaning: "to have a narrow view of the world",
        note: "Literally “the frog in the well does not know the ocean”. Said of someone who judges everything by their own small world; often shortened to 井の中の蛙.",
        example: [
          "井の中の蛙大海を知らず。もっと広い世界を見たい。",
          "The frog in the well does not know the ocean. I want to see more of the world.",
        ],
      },
    },
    {
      word: "知らぬが仏",
      reading: "しらぬがほとけ",
      exampleReading: "ねだんはきかないほうがいいよ。しらぬがほとけだ。",
      chapter: 4,
      fr: {
        meaning: "mieux vaut parfois ne pas savoir",
        note: "Mot à mot : « qui ne sait pas est un bouddha », c'est-à-dire serein. Se dit quand la vérité ne ferait que troubler, parfois pour se moquer d'une personne qui ignore tout.",
        example: [
          "値段は聞かないほうがいいよ。知らぬが仏だ。",
          "Il vaut mieux ne pas demander le prix. Parfois, mieux vaut ne pas savoir.",
        ],
      },
      en: {
        meaning: "ignorance is bliss",
        note: "Literally “not knowing is being a buddha”, that is, serene. Said when the truth would only upset someone, sometimes to poke fun at a person who has no idea.",
        example: [
          "値段は聞かないほうがいいよ。知らぬが仏だ。",
          "You'd better not ask the price. Ignorance is bliss.",
        ],
      },
    },
  ],
};
