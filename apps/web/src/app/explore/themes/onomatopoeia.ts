import type { Theme } from "./types";

export const theme: Theme = {
  slug: "onomatopoeia",
  heading: "オノマトペ",
  title: {
    fr: "Onomatopées",
    en: "Onomatopoeia",
  },
  description: {
    fr: "Des mots qui imitent un son, un mouvement ou une sensation.",
    en: "Words that imitate a sound, a movement or a feeling.",
  },
  intro: {
    fr: "En japonais, la pluie, un cœur qui s'emballe ou un pain moelleux ont chacun leur petit mot sonore, qu'on emploie tous les jours, à tout âge.",
    en: "In Japanese, the rain, a racing heart and a fluffy loaf of bread each have their own little sound word, used every day by people of all ages.",
  },
  chapters: [
    {
      id: 1,
      title: {
        fr: "Émotions",
        en: "Feelings",
      },
      intro: {
        fr: "Le cœur qui bat, l'impatience, l'agacement : ces mots disent ce qu'on ressent.",
        en: "A pounding heart, excitement, irritation: these words say how you feel.",
      },
    },
    {
      id: 2,
      title: {
        fr: "Sensations du corps",
        en: "Body sensations",
      },
      intro: {
        fr: "Faim, vertige, douleur ou fatigue : de quoi décrire ce qui se passe dans le corps.",
        en: "Hunger, dizziness, pain or tiredness: words for what is going on in your body.",
      },
    },
    {
      id: 3,
      title: {
        fr: "Sons et mouvements",
        en: "Sounds and movements",
      },
      intro: {
        fr: "La pluie, le tonnerre, une porte à laquelle on frappe : ce qu'on entend et ce qu'on voit bouger.",
        en: "Rain, thunder, a knock at the door: what you hear and what you see moving.",
      },
    },
    {
      id: 4,
      title: {
        fr: "États et textures",
        en: "States and textures",
      },
      intro: {
        fr: "Doux, gluant, usé ou paisible : l'aspect des choses et l'état des gens.",
        en: "Fluffy, slimy, worn out or relaxed: how things feel and what state people are in.",
      },
    },
  ],
  pages: [[1, 2, 3, 4]],
  words: [
    {
      word: "ドキドキ",
      reading: "どきどき",
      exampleReading: "はっぴょうのまえはいつもドキドキする。",
      chapter: 1,
      fr: {
        meaning: "avoir le cœur qui bat",
        note: "Le bruit du cœur qui s'emballe : trac, peur ou émoi amoureux. C'est le contexte qui tranche.",
        example: ["発表の前はいつもドキドキする。", "J'ai toujours le trac avant un exposé."],
      },
      en: {
        meaning: "heart pounding",
        note: "The sound of a racing heart: nerves, fear or a crush. Context tells you which.",
        example: ["発表の前はいつもドキドキする。", "I always get nervous before a presentation."],
      },
    },
    {
      word: "ワクワク",
      reading: "わくわく",
      exampleReading: "あしたのりょこうをかんがえると、ワクワクする。",
      chapter: 1,
      fr: {
        meaning: "être tout excité, impatient",
        note: "L'excitation joyeuse avant quelque chose qu'on attend. Contrairement à ドキドキ, il n'y a pas d'inquiétude dans l'usage actuel.",
        example: [
          "明日の旅行を考えると、ワクワクする。",
          "Je suis tout excité en pensant au voyage de demain.",
        ],
      },
      en: {
        meaning: "excited, looking forward",
        note: "Happy excitement about something to come. Unlike ドキドキ, there is no worry in it in current usage.",
        example: [
          "明日の旅行を考えると、ワクワクする。",
          "I get excited just thinking about tomorrow's trip.",
        ],
      },
    },
    {
      word: "イライラ",
      reading: "いらいら",
      exampleReading: "でんしゃがこなくて、イライラしている。",
      chapter: 1,
      fr: {
        meaning: "être agacé, à cran",
        note: "Un agacement qui dure ou qui monte, par exemple dans une file d'attente ou un embouteillage.",
        example: ["電車が来なくて、イライラしている。", "Le train n'arrive pas et ça m'agace."],
      },
      en: {
        meaning: "irritated, on edge",
        note: "Irritation that lasts or builds up, for instance in a queue or a traffic jam.",
        example: [
          "電車が来なくて、イライラしている。",
          "The train isn't coming and I'm getting irritated.",
        ],
      },
    },
    {
      word: "しょんぼり",
      reading: "しょんぼり",
      exampleReading: "しあいにまけて、おとうとはしょんぼりしている。",
      chapter: 1,
      fr: {
        meaning: "abattu, tout triste",
        note: "Une tristesse qui se voit : tête basse, épaules tombantes. Souvent dit avec tendresse, d'un enfant par exemple.",
        example: [
          "試合に負けて、弟はしょんぼりしている。",
          "Mon petit frère est tout triste d'avoir perdu le match.",
        ],
      },
      en: {
        meaning: "downcast, dejected",
        note: "Sadness you can see: head down, shoulders drooping. Often said with affection, of a child for example.",
        example: [
          "試合に負けて、弟はしょんぼりしている。",
          "My little brother is moping because he lost the match.",
        ],
      },
    },
    {
      word: "うきうき",
      reading: "うきうき",
      exampleReading: "かのじょはあさからうきうきしている。",
      chapter: 1,
      fr: {
        meaning: "tout joyeux, le cœur léger",
        note: "Une bonne humeur qui se remarque dans les gestes ou la voix, souvent parce qu'un moment agréable approche.",
        example: ["彼女は朝からうきうきしている。", "Elle est toute guillerette depuis ce matin."],
      },
      en: {
        meaning: "cheerful, in high spirits",
        note: "A good mood that shows in someone's movements or voice, often because something nice is coming up.",
        example: [
          "彼女は朝からうきうきしている。",
          "She's been in high spirits since this morning.",
        ],
      },
    },
    {
      word: "ほっと",
      reading: "ほっと",
      exampleReading: "さいふがみつかって、ほっとした。",
      chapter: 1,
      fr: {
        meaning: "être soulagé",
        note: "S'emploie surtout sous la forme ほっとする, quand une inquiétude disparaît. Se dit aussi d'un moment de détente.",
        example: [
          "財布が見つかって、ほっとした。",
          "J'ai retrouvé mon portefeuille, quel soulagement !",
        ],
      },
      en: {
        meaning: "relieved",
        note: "Mostly used as ほっとする, when a worry goes away. It also describes a moment of relaxation.",
        example: ["財布が見つかって、ほっとした。", "I was so relieved when my wallet turned up."],
      },
    },
    {
      word: "もやもや",
      reading: "もやもや",
      exampleReading: "かれのへんじをきいて、もやもやした。",
      chapter: 1,
      fr: {
        meaning: "avoir un malaise confus",
        note: "Quand quelque chose vous gêne sans que vous sachiez dire quoi, ou qu'une question reste sans réponse claire.",
        example: [
          "彼の返事を聞いて、もやもやした。",
          "Sa réponse m'a laissé une drôle d'impression.",
        ],
      },
      en: {
        meaning: "vaguely uneasy, unsettled",
        note: "For when something bothers you but you can't say quite what, or when a matter is left unresolved.",
        example: ["彼の返事を聞いて、もやもやした。", "His answer left me with a nagging feeling."],
      },
    },
    {
      word: "うっとり",
      reading: "うっとり",
      exampleReading: "うつくしいうたごえにうっとりした。",
      chapter: 1,
      fr: {
        meaning: "sous le charme, en extase",
        note: "On s'oublie devant quelque chose de beau : une musique, un paysage, un visage.",
        example: ["美しい歌声にうっとりした。", "J'ai été envoûté par cette belle voix."],
      },
      en: {
        meaning: "enchanted, spellbound",
        note: "Losing yourself in something beautiful: music, a view, a face.",
        example: ["美しい歌声にうっとりした。", "I was enchanted by the beautiful singing."],
      },
    },
    {
      word: "ぺこぺこ",
      reading: "ぺこぺこ",
      exampleReading: "おなかがぺこぺこだ。なにかたべよう。",
      chapter: 2,
      fr: {
        meaning: "mourir de faim",
        note: "Se dit du ventre vide, avec お腹. Le même mot décrit aussi quelqu'un qui multiplie les courbettes.",
        example: ["お腹がぺこぺこだ。何か食べよう。", "Je meurs de faim. Mangeons quelque chose."],
      },
      en: {
        meaning: "starving, very hungry",
        note: "Said of an empty stomach, with お腹. The same word also describes someone bowing over and over.",
        example: ["お腹がぺこぺこだ。何か食べよう。", "I'm starving. Let's eat something."],
      },
    },
    {
      word: "くらくら",
      reading: "くらくら",
      exampleReading: "きゅうにたったら、あたまがくらくらした。",
      chapter: 2,
      fr: {
        meaning: "avoir la tête qui tourne",
        note: "Pour un vertige : en se levant trop vite, à cause de la chaleur ou de la fièvre.",
        example: [
          "急に立ったら、頭がくらくらした。",
          "Je me suis levé d'un coup et j'ai eu la tête qui tourne.",
        ],
      },
      en: {
        meaning: "dizzy, light-headed",
        note: "For a dizzy spell: from standing up too fast, from heat or from a fever.",
        example: ["急に立ったら、頭がくらくらした。", "I stood up suddenly and felt dizzy."],
      },
    },
    {
      word: "ひりひり",
      reading: "ひりひり",
      exampleReading: "ひやけしたせなかがひりひりする。",
      chapter: 2,
      fr: {
        meaning: "ça brûle, ça pique",
        note: "Une douleur légère mais cuisante, en surface : coup de soleil, écorchure, ou bouche en feu après un plat épicé.",
        example: ["日焼けした背中がひりひりする。", "Mon coup de soleil dans le dos me brûle."],
      },
      en: {
        meaning: "stinging, burning",
        note: "A mild, tingling pain on the surface: sunburn, a graze, or a mouth on fire after spicy food.",
        example: ["日焼けした背中がひりひりする。", "My sunburned back is stinging."],
      },
    },
    {
      word: "ぞくぞく",
      reading: "ぞくぞく",
      exampleReading: "ねつがあるのか、せなかがぞくぞくする。",
      chapter: 2,
      fr: {
        meaning: "avoir des frissons",
        note: "Des frissons de froid ou de fièvre, mais aussi de peur ou d'excitation.",
        example: [
          "熱があるのか、背中がぞくぞくする。",
          "J'ai des frissons dans le dos, j'ai peut-être de la fièvre.",
        ],
      },
      en: {
        meaning: "shivers, chills",
        note: "Shivers from cold or fever, but also from fear or excitement.",
        example: [
          "熱があるのか、背中がぞくぞくする。",
          "I have chills down my back. Maybe I have a fever.",
        ],
      },
    },
    {
      word: "ずきずき",
      reading: "ずきずき",
      exampleReading: "むしばがずきずきいたむ。",
      chapter: 2,
      fr: {
        meaning: "douleur qui lance",
        note: "Une douleur qui bat par vagues, comme un mal de dents, un mal de tête ou une plaie. Utile chez le médecin.",
        example: ["虫歯がずきずき痛む。", "Ma carie me lance."],
      },
      en: {
        meaning: "throbbing pain",
        note: "Pain that comes in pulses, like a toothache, a headache or a wound. Handy at the doctor's.",
        example: ["虫歯がずきずき痛む。", "My bad tooth is throbbing."],
      },
    },
    {
      word: "むずむず",
      reading: "むずむず",
      exampleReading: "かふんのせいで、はながむずむずする。",
      chapter: 2,
      fr: {
        meaning: "ça chatouille, ça démange",
        note: "Le nez avant un éternuement, ou la peau qui démange. Se dit aussi quand on brûle d'envie de faire quelque chose.",
        example: [
          "花粉のせいで、鼻がむずむずする。",
          "J'ai le nez qui chatouille à cause du pollen.",
        ],
      },
      en: {
        meaning: "tickly, itchy",
        note: "A nose about to sneeze, or itchy skin. Also said when you are itching to do something.",
        example: ["花粉のせいで、鼻がむずむずする。", "The pollen is making my nose tickle."],
      },
    },
    {
      word: "へとへと",
      reading: "へとへと",
      exampleReading: "いちにちじゅうあるいて、もうへとへとだ。",
      chapter: 2,
      fr: {
        meaning: "épuisé, à plat",
        note: "La fatigue de quelqu'un qui n'a plus de forces, après un effort ou une longue journée.",
        example: [
          "一日中歩いて、もうへとへとだ。",
          "J'ai marché toute la journée, je suis à plat.",
        ],
      },
      en: {
        meaning: "exhausted, worn out",
        note: "The tiredness of someone with no strength left, after an effort or a long day.",
        example: ["一日中歩いて、もうへとへとだ。", "I've been walking all day and I'm worn out."],
      },
    },
    {
      word: "ザーザー",
      reading: "ざーざー",
      exampleReading: "そとはあめがザーザーふっている。",
      chapter: 3,
      fr: {
        meaning: "pleuvoir à verse",
        note: "Le bruit d'une forte pluie ou de l'eau qui coule en abondance. Pour une pluie fine et calme, on dit しとしと.",
        example: ["外は雨がザーザー降っている。", "Dehors, il pleut à verse."],
      },
      en: {
        meaning: "pouring rain",
        note: "The sound of heavy rain or of water gushing. For quiet, gentle rain, say しとしと.",
        example: ["外は雨がザーザー降っている。", "It's pouring outside."],
      },
    },
    {
      word: "ゴロゴロ",
      reading: "ごろごろ",
      exampleReading: "とおくでかみなりがゴロゴロなっている。",
      chapter: 3,
      fr: {
        meaning: "gronder, rouler",
        note: "Le tonnerre, un objet lourd qui roule, ou un chat qui ronronne. 家でゴロゴロする, c'est traîner chez soi sans rien faire.",
        example: ["遠くで雷がゴロゴロ鳴っている。", "Le tonnerre gronde au loin."],
      },
      en: {
        meaning: "rumbling, rolling",
        note: "Thunder, something heavy rolling, or a cat purring. 家でゴロゴロする means to laze around at home.",
        example: ["遠くで雷がゴロゴロ鳴っている。", "Thunder is rumbling in the distance."],
      },
    },
    {
      word: "キラキラ",
      reading: "きらきら",
      exampleReading: "ほしがキラキラひかっている。",
      chapter: 3,
      fr: {
        meaning: "scintiller, briller",
        note: "Une lumière qui scintille : étoiles, bijoux, reflets sur l'eau. Se dit aussi des yeux de quelqu'un d'enthousiaste.",
        example: ["星がキラキラ光っている。", "Les étoiles scintillent."],
      },
      en: {
        meaning: "sparkling, twinkling",
        note: "Light that twinkles: stars, jewels, sun on water. Also said of an enthusiastic person's eyes.",
        example: ["星がキラキラ光っている。", "The stars are twinkling."],
      },
    },
    {
      word: "ふらふら",
      reading: "ふらふら",
      exampleReading: "よったちちがふらふらあるいている。",
      chapter: 3,
      fr: {
        meaning: "tituber, chanceler",
        note: "Une démarche instable, sous l'effet de la fatigue, de la faim ou de l'alcool. Peut aussi vouloir dire errer sans but.",
        example: ["酔った父がふらふら歩いている。", "Mon père a bu et marche en titubant."],
      },
      en: {
        meaning: "unsteady, staggering",
        note: "An unsteady walk, from tiredness, hunger or drink. It can also mean wandering about aimlessly.",
        example: ["酔った父がふらふら歩いている。", "My dad is drunk and staggering along."],
      },
    },
    {
      word: "ガタガタ",
      reading: "がたがた",
      exampleReading: "かぜでまどがガタガタなっている。",
      chapter: 3,
      fr: {
        meaning: "trembler avec bruit",
        note: "Le bruit d'une chose dure qui vibre ou qui est bancale : fenêtre, table, vieille voiture. Se dit aussi d'une personne qui tremble de froid ou de peur.",
        example: ["風で窓がガタガタ鳴っている。", "Les fenêtres tremblent à cause du vent."],
      },
      en: {
        meaning: "rattling, shaking",
        note: "The noise of something hard that shakes or wobbles: a window, a table, an old car. Also said of a person trembling with cold or fear.",
        example: ["風で窓がガタガタ鳴っている。", "The windows are rattling in the wind."],
      },
    },
    {
      word: "ピカッ",
      reading: "ぴかっ",
      exampleReading: "そらがピカッとひかった。",
      chapter: 3,
      fr: {
        meaning: "un éclair, un flash",
        note: "Un éclat bref et soudain, comme la foudre ou un flash. S'emploie avec と : ピカッと光る.",
        example: ["空がピカッと光った。", "Un éclair a illuminé le ciel."],
      },
      en: {
        meaning: "a sudden flash",
        note: "A short, sudden burst of light, like lightning or a camera flash. Used with と: ピカッと光る.",
        example: ["空がピカッと光った。", "There was a sudden flash in the sky."],
      },
    },
    {
      word: "トントン",
      reading: "とんとん",
      exampleReading: "だれかがドアをトントンとたたいた。",
      chapter: 3,
      fr: {
        meaning: "toc toc, petits coups",
        note: "De petits coups légers et répétés : à une porte, sur une épaule, ou un couteau sur la planche à découper.",
        example: ["誰かがドアをトントンとたたいた。", "Quelqu'un a frappé doucement à la porte."],
      },
      en: {
        meaning: "knock knock, tapping",
        note: "Light, repeated taps: on a door, on a shoulder, or a knife on a chopping board.",
        example: ["誰かがドアをトントンとたたいた。", "Someone tapped on the door."],
      },
    },
    {
      word: "ふわふわ",
      reading: "ふわふわ",
      exampleReading: "このパンはふわふわでおいしい。",
      chapter: 4,
      fr: {
        meaning: "moelleux, tout doux, léger",
        note: "Pour ce qui est léger et doux au toucher : pain, couette, nuage, poil d'un animal.",
        example: ["このパンはふわふわでおいしい。", "Ce pain est moelleux et délicieux."],
      },
      en: {
        meaning: "fluffy, soft and light",
        note: "For things that are light and soft to the touch: bread, a duvet, a cloud, an animal's fur.",
        example: ["このパンはふわふわでおいしい。", "This bread is fluffy and delicious."],
      },
    },
    {
      word: "もちもち",
      reading: "もちもち",
      exampleReading: "このうどんはめんがもちもちしている。",
      chapter: 4,
      fr: {
        meaning: "moelleux et élastique",
        note: "Une texture tendre, mais qui résiste sous la dent. C'est un compliment, pour des nouilles, du pain ou une peau rebondie.",
        example: [
          "このうどんは麺がもちもちしている。",
          "Ces udon sont bien élastiques sous la dent.",
        ],
      },
      en: {
        meaning: "soft and chewy",
        note: "A tender texture with some bounce. It is a compliment, for noodles, bread or plump skin.",
        example: ["このうどんは麺がもちもちしている。", "These udon noodles are nice and chewy."],
      },
    },
    {
      word: "つるつる",
      reading: "つるつる",
      exampleReading: "みちがこおって、つるつるすべる。",
      chapter: 4,
      fr: {
        meaning: "lisse, glissant",
        note: "Une surface sans aucune aspérité : peau, verglas, crâne chauve. Imite aussi le bruit des nouilles qu'on aspire.",
        example: ["道が凍って、つるつる滑る。", "La route est gelée et ça glisse."],
      },
      en: {
        meaning: "smooth, slippery",
        note: "A surface with no roughness at all: skin, ice, a bald head. It also imitates the sound of slurping noodles.",
        example: ["道が凍って、つるつる滑る。", "The road is icy and slippery."],
      },
    },
    {
      word: "ぬるぬる",
      reading: "ぬるぬる",
      exampleReading: "いしがぬるぬるしていて、ころびそうになった。",
      chapter: 4,
      fr: {
        meaning: "gluant, visqueux",
        note: "Glissant parce que couvert de quelque chose d'humide ou de gras, comme une anguille ou des algues. Souvent désagréable.",
        example: [
          "石がぬるぬるしていて、転びそうになった。",
          "Les pierres étaient gluantes, j'ai failli tomber.",
        ],
      },
      en: {
        meaning: "slimy",
        note: "Slippery because of a wet or greasy film, like an eel or seaweed. Often unpleasant.",
        example: [
          "石がぬるぬるしていて、転びそうになった。",
          "The stones were slimy and I almost fell.",
        ],
      },
    },
    {
      word: "さらさら",
      reading: "さらさら",
      exampleReading: "あねのかみはさらさらだ。",
      chapter: 4,
      fr: {
        meaning: "soyeux, fluide, qui glisse",
        note: "Pour ce qui est sec, fin et ne colle pas : cheveux lisses, sable, poudre. Évoque aussi le murmure d'un ruisseau.",
        example: ["姉の髪はさらさらだ。", "Ma sœur a les cheveux soyeux."],
      },
      en: {
        meaning: "silky, smooth and dry",
        note: "For things that are dry, fine and not sticky: sleek hair, sand, powder. It also suggests the murmur of a stream.",
        example: ["姉の髪はさらさらだ。", "My sister's hair is silky smooth."],
      },
    },
    {
      word: "ぐっすり",
      reading: "ぐっすり",
      exampleReading: "きのうはぐっすりねむれた。",
      chapter: 4,
      fr: {
        meaning: "(dormir) profondément",
        note: "S'emploie presque toujours avec un verbe comme 寝る ou 眠る.",
        example: ["昨日はぐっすり眠れた。", "J'ai dormi comme une souche cette nuit."],
      },
      en: {
        meaning: "sound (asleep), deeply",
        note: "Almost always used with a verb like 寝る or 眠る.",
        example: ["昨日はぐっすり眠れた。", "I slept like a log last night."],
      },
    },
    {
      word: "のんびり",
      reading: "のんびり",
      exampleReading: "しゅうまつはおんせんでのんびりしたい。",
      chapter: 4,
      fr: {
        meaning: "tranquillement, sans se presser",
        note: "Prendre son temps, sans souci ni horaire. Décrit aussi une personne au tempérament paisible.",
        example: [
          "週末は温泉でのんびりしたい。",
          "Ce week-end, j'ai envie de me détendre aux sources chaudes.",
        ],
      },
      en: {
        meaning: "relaxed, taking it easy",
        note: "Taking your time, with no worries and no schedule. Also describes an easygoing person.",
        example: [
          "週末は温泉でのんびりしたい。",
          "I want to take it easy at a hot spring this weekend.",
        ],
      },
    },
    {
      word: "ぼろぼろ",
      reading: "ぼろぼろ",
      exampleReading: "このくつはもうぼろぼろだ。",
      chapter: 4,
      fr: {
        meaning: "en lambeaux, très usé",
        note: "Pour un objet usé jusqu'à la corde. Se dit aussi d'une personne à bout, physiquement ou moralement.",
        example: ["この靴はもうぼろぼろだ。", "Ces chaussures sont complètement usées."],
      },
      en: {
        meaning: "worn out, falling apart",
        note: "For something worn to pieces. Also said of a person who is a wreck, physically or emotionally.",
        example: ["この靴はもうぼろぼろだ。", "These shoes are falling apart."],
      },
    },
  ],
};
