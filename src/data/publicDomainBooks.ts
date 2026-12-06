import { buildTimedSegments } from "../audio/syncEngine";
import type { BookRecord, SfxCue, VoiceProfile } from "../audio/types";

function makeBook(params: {
  id: string;
  title: string;
  author: string;
  year: number;
  language: "en" | "pt-BR" | "es" | "fr";
  genre: string;
  synopsis: string;
  spineColor: string;
  spineAccent: string;
  coverPalette: [string, string, string];
  cast: VoiceProfile[];
  chapters: Array<{
    id: string;
    title: string;
    segments: Array<{
      id: string;
      speaker: string;
      voiceId: string;
      text: string;
      sfxCues?: SfxCue[];
    }>;
  }>;
}): BookRecord {
  const builtChapters = params.chapters.map((ch) => {
    const timed = buildTimedSegments(ch.segments, 150);
    return {
      id: ch.id,
      title: ch.title,
      segments: timed.segments,
      words: timed.words,
      totalDurationMs: timed.totalDurationMs,
    };
  });

  const stickers = params.cast.map((voice) => ({
    voiceId: voice.id,
    label: voice.name,
    line: voice.sampleLine,
    sfx: voice.role === "character" ? ("chime" as const) : ("page-turn" as const),
  }));

  return {
    id: params.id,
    title: params.title,
    author: params.author,
    year: params.year,
    language: params.language,
    genre: params.genre,
    license: "Public Domain",
    synopsis: params.synopsis,
    spineColor: params.spineColor,
    spineAccent: params.spineAccent,
    coverPalette: params.coverPalette,
    cast: params.cast,
    chapters: builtChapters,
    stickers,
  };
}

export const PUBLIC_DOMAIN_BOOKS: BookRecord[] = [
  makeBook({
    id: "scandal-in-bohemia",
    title: "A Scandal in Bohemia",
    author: "Arthur Conan Doyle",
    year: 1891,
    language: "en",
    genre: "Detective mystery",
    synopsis:
      "Sherlock Holmes is drawn into an intricate royal intrigue in London, where keen observation faces an opponent who matches his wit.",
    spineColor: "#1D3557",
    spineAccent: "#FFD66F",
    coverPalette: ["#0F223A", "#2C4E78", "#E9A948"],
    cast: [
      {
        id: "watson",
        name: "Dr. Watson",
        role: "narrator",
        pitch: 0.96,
        rate: 0.98,
        timbre: "warm-baritone",
        description: "Measured Victorian chronicler",
        sampleLine: "To Sherlock Holmes she is always the woman.",
        accentColor: "#B4691E",
      },
      {
        id: "holmes",
        name: "Sherlock Holmes",
        role: "character",
        pitch: 1.06,
        rate: 1.05,
        timbre: "bright-tenor",
        description: "Incisive, rapid deductive cadence",
        sampleLine: "You see, but you do not observe. The distinction is clear.",
        accentColor: "#2B6CB0",
      },
    ],
    chapters: [
      {
        id: "bohemia-ch1",
        title: "Chapter I — Baker Street",
        segments: [
          {
            id: "boh-1",
            speaker: "Dr. Watson",
            voiceId: "watson",
            sfxCues: [{ type: "rain", atWordIndex: 0, label: "London rain" }],
            text: "And yet I believe that my eyes are as good as yours.",
          },
          {
            id: "boh-2",
            speaker: "Sherlock Holmes",
            voiceId: "holmes",
            sfxCues: [{ type: "footsteps", atWordIndex: 2, label: "Steps in the hall" }],
            text: "Quite so. You see, but you do not observe. The distinction is clear. For example, you have frequently seen the steps which lead up from the hall to this room.",
          },
          {
            id: "boh-3",
            speaker: "Dr. Watson",
            voiceId: "watson",
            text: "Frequently.",
          },
          {
            id: "boh-4",
            speaker: "Sherlock Holmes",
            voiceId: "holmes",
            text: "How often?",
          },
          {
            id: "boh-5",
            speaker: "Dr. Watson",
            voiceId: "watson",
            text: "Well, some hundreds of times.",
          },
          {
            id: "boh-6",
            speaker: "Sherlock Holmes",
            voiceId: "holmes",
            text: "Then how many are there?",
          },
          {
            id: "boh-7",
            speaker: "Dr. Watson",
            voiceId: "watson",
            text: "How many? I do not know.",
          },
          {
            id: "boh-8",
            speaker: "Sherlock Holmes",
            voiceId: "holmes",
            text: "Quite so! You have not observed. And yet you have seen. That is just my point. Now, I know that there are seventeen steps, because I have both seen and observed.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "treasure-island",
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    year: 1883,
    language: "en",
    genre: "Maritime adventure",
    synopsis:
      "Young Jim Hawkins discovers an old sea captain's parchment chart and sails aboard the Hispaniola in pursuit of buried gold.",
    spineColor: "#6B2D2B",
    spineAccent: "#F4C95D",
    coverPalette: ["#3D1C1A", "#8B4535", "#F0B95B"],
    cast: [
      {
        id: "jim",
        name: "Jim Hawkins",
        role: "narrator",
        pitch: 1.12,
        rate: 1.0,
        timbre: "bright-tenor",
        description: "Earnest, observant young innkeeper",
        sampleLine: "I remember him as if it were yesterday, plodding to the inn door.",
        accentColor: "#2B6CB0",
      },
      {
        id: "captain",
        name: "The Captain (Billy Bones)",
        role: "character",
        pitch: 0.78,
        rate: 0.9,
        timbre: "deep-bass",
        description: "Weather-beaten, gravelly old seadog",
        sampleLine: "Fifteen men on the dead man's chest — Yo-ho-ho, and a bottle of rum!",
        accentColor: "#9B2C2C",
      },
    ],
    chapters: [
      {
        id: "treasure-ch1",
        title: "Chapter I — The Old Sea-dog at the Admiral Benbow",
        segments: [
          {
            id: "ti-1",
            speaker: "Jim Hawkins",
            voiceId: "jim",
            sfxCues: [{ type: "harbor-waves", atWordIndex: 0, label: "Harbor waves" }],
            text: "I remember him as if it were yesterday, as he came plodding to the inn door, his sea-chest following behind him in a hand-barrow.",
          },
          {
            id: "ti-2",
            speaker: "Jim Hawkins",
            voiceId: "jim",
            sfxCues: [{ type: "door-creak", atWordIndex: 0, label: "Inn door creaks" }],
            text: "He was a tall, strong, heavy, nut-brown man, with his tarry pigtail falling over the shoulders of his soiled blue coat.",
          },
          {
            id: "ti-3",
            speaker: "The Captain (Billy Bones)",
            voiceId: "captain",
            sfxCues: [{ type: "footsteps", atWordIndex: 0, label: "Heavy boots" }],
            text: "This is a handy cove, and a pleasant sittyated grog-shop. Much company, mate?",
          },
          {
            id: "ti-4",
            speaker: "Jim Hawkins",
            voiceId: "jim",
            text: "My father told him no, very little company, the more was the pity.",
          },
          {
            id: "ti-5",
            speaker: "The Captain (Billy Bones)",
            voiceId: "captain",
            text: "Well, then, this is the berth for me. Here you, matey, bring up the chest. I'll stay here a bit.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    language: "en",
    genre: "Classic romance",
    synopsis:
      "Wit and social irony unfold across Hertfordshire drawing rooms as Elizabeth Bennet and Mr. Darcy confront their own pride.",
    spineColor: "#2C5E4F",
    spineAccent: "#F7DFB2",
    coverPalette: ["#1E4338", "#4D7C68", "#EED6A7"],
    cast: [
      {
        id: "austen-narrator",
        name: "Narrator",
        role: "narrator",
        pitch: 1.05,
        rate: 0.98,
        timbre: "crisp-alto",
        description: "Witty Regency chronicler",
        sampleLine: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
        accentColor: "#1F7A5C",
      },
      {
        id: "mrs-bennet",
        name: "Mrs. Bennet",
        role: "character",
        pitch: 1.22,
        rate: 1.08,
        timbre: "crisp-alto",
        description: "Animated, eager matchmaker",
        sampleLine: "My dear Mr. Bennet, have you heard that Netherfield Park is let at last?",
        accentColor: "#B83280",
      },
      {
        id: "mr-bennet",
        name: "Mr. Bennet",
        role: "character",
        pitch: 0.88,
        rate: 0.95,
        timbre: "warm-baritone",
        description: "Dry, sardonic gentleman",
        sampleLine: "You want to tell me, and I have no objection to hearing it.",
        accentColor: "#4A5568",
      },
    ],
    chapters: [
      {
        id: "pp-ch1",
        title: "Chapter I — Netherfield Park",
        segments: [
          {
            id: "pp-1",
            speaker: "Narrator",
            voiceId: "austen-narrator",
            text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
          },
          {
            id: "pp-2",
            speaker: "Mrs. Bennet",
            voiceId: "mrs-bennet",
            text: "My dear Mr. Bennet, have you heard that Netherfield Park is let at last?",
          },
          {
            id: "pp-3",
            speaker: "Mr. Bennet",
            voiceId: "mr-bennet",
            text: "I have not. But it is returned as soon as you wish to tell me, and I have no objection to hearing it.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "romeo-and-juliet",
    title: "Romeo and Juliet",
    author: "William Shakespeare",
    year: 1597,
    language: "en",
    genre: "Tragic drama",
    synopsis:
      "In fair Verona, two star-crossed lovers defy an ancient family feud beneath moonlit balconies.",
    spineColor: "#5B2A52",
    spineAccent: "#FFD66F",
    coverPalette: ["#3B1835", "#7B3F6D", "#F4CA64"],
    cast: [
      {
        id: "chorus",
        name: "Chorus",
        role: "narrator",
        pitch: 0.94,
        rate: 0.95,
        timbre: "warm-baritone",
        description: "Poetic stage narrator",
        sampleLine: "Two households, both alike in dignity, in fair Verona, where we lay our scene.",
        accentColor: "#6B46C1",
      },
      {
        id: "romeo",
        name: "Romeo",
        role: "character",
        pitch: 1.08,
        rate: 1.0,
        timbre: "bright-tenor",
        description: "Ardent young Montague",
        sampleLine: "But soft! What light through yonder window breaks? It is the east, and Juliet is the sun.",
        accentColor: "#2B6CB0",
      },
      {
        id: "juliet",
        name: "Juliet",
        role: "character",
        pitch: 1.24,
        rate: 0.98,
        timbre: "crisp-alto",
        description: "Resolute young Capulet",
        sampleLine: "What is in a name? That which we call a rose by any other name would smell as sweet.",
        accentColor: "#B83280",
      },
    ],
    chapters: [
      {
        id: "rj-prologue",
        title: "Prologue & Balcony",
        segments: [
          {
            id: "rj-1",
            speaker: "Chorus",
            voiceId: "chorus",
            sfxCues: [{ type: "chime", atWordIndex: 0, label: "Verona bells" }],
            text: "Two households, both alike in dignity, in fair Verona, where we lay our scene, from ancient grudge break to new mutiny.",
          },
          {
            id: "rj-2",
            speaker: "Romeo",
            voiceId: "romeo",
            text: "But, soft! What light through yonder window breaks? It is the east, and Juliet is the sun.",
          },
          {
            id: "rj-3",
            speaker: "Juliet",
            voiceId: "juliet",
            text: "O Romeo, Romeo! Wherefore art thou Romeo? What is in a name? That which we call a rose by any other name would smell as sweet.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "dom-casmurro",
    title: "Dom Casmurro",
    author: "Machado de Assis",
    year: 1899,
    language: "pt-BR",
    genre: "Literatura brasileira",
    synopsis:
      "Bento Santiago revisita as memórias da juventude no Rio de Janeiro, o amor por Capitu e os mistérios dos olhos de ressaca.",
    spineColor: "#224B5B",
    spineAccent: "#FFD66F",
    coverPalette: ["#14313D", "#2E6D7E", "#F5C451"],
    cast: [
      {
        id: "bentinho",
        name: "Bentinho",
        role: "narrator",
        pitch: 0.92,
        rate: 0.96,
        timbre: "warm-baritone",
        description: "Narrador introspectivo e irônico",
        sampleLine: "Uma noite destas, vindo da cidade para o Engenho Novo, encontrei no trem um rapaz aqui do bairro.",
        accentColor: "#2B6CB0",
      },
      {
        id: "capitu",
        name: "Capitu",
        role: "character",
        pitch: 1.2,
        rate: 1.02,
        timbre: "crisp-alto",
        description: "Olhar oblíquo e dissimulado",
        sampleLine: "Vai embaraçar-me o cabelo todo, isso sim.",
        accentColor: "#B83280",
      },
    ],
    chapters: [
      {
        id: "dc-ch32",
        title: "Capítulo XXXII — Olhos de ressaca",
        segments: [
          {
            id: "dc-1",
            speaker: "Bentinho",
            voiceId: "bentinho",
            sfxCues: [{ type: "harbor-waves", atWordIndex: 0, label: "Ondas de ressaca" }],
            text: "Tinha-me lembrado a definição que José Dias dera deles, olhos de cigana oblíqua e dissimulada. Olhos de ressaca? Vá, de ressaca.",
          },
          {
            id: "dc-2",
            speaker: "Bentinho",
            voiceId: "bentinho",
            text: "Traziam não sei que fluido misterioso e enérgico, uma força que arrastava para dentro, como a vaga que se retira da praia, nos dias de ressaca.",
          },
          {
            id: "dc-3",
            speaker: "Capitu",
            voiceId: "capitu",
            text: "— Vai embaraçar-me o cabelo todo, isso sim.",
          },
          {
            id: "dc-4",
            speaker: "Bentinho",
            voiceId: "bentinho",
            text: "— Se embaraçar, você desembaraça depois.",
          },
          {
            id: "dc-5",
            speaker: "Capitu",
            voiceId: "capitu",
            text: "— Vamos ver.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "o-pequeno-principe",
    title: "O Pequeno Príncipe",
    author: "Antoine de Saint-Exupéry",
    year: 1943,
    language: "pt-BR",
    genre: "Fábula poética",
    synopsis:
      "Um piloto perdido no deserto do Saara encontra um pequeno príncipe vindo de outro planeta, em uma jornada sobre amizade, amor e o essencial invisível aos olhos.",
    spineColor: "#1D4E89",
    spineAccent: "#F7B801",
    coverPalette: ["#0F2C59", "#1D4E89", "#F7B801"],
    cast: [
      {
        id: "aviador",
        name: "Aviador",
        role: "narrator",
        pitch: 0.94,
        rate: 0.98,
        timbre: "warm-baritone",
        description: "Narrador reflexivo perdido no Saara",
        sampleLine: "Quando eu tinha seis anos, vi uma vez uma estampa magnífica num livro sobre a floresta virgem.",
        accentColor: "#2B6CB0",
      },
      {
        id: "principe",
        name: "Pequeno Príncipe",
        role: "character",
        pitch: 1.24,
        rate: 1.03,
        timbre: "bright-tenor",
        description: "Voz jovem, curiosa e serena",
        sampleLine: "— Por favor... desenha-me um carneiro!",
        accentColor: "#D97706",
      },
    ],
    chapters: [
      {
        id: "pp-ch1",
        title: "Capítulo I — A Jiboia e o Chapéu",
        segments: [
          {
            id: "pp-1",
            speaker: "Aviador",
            voiceId: "aviador",
            sfxCues: [{ type: "page-turn", atWordIndex: 0, label: "Folha do livro" }],
            text: "Quando eu tinha seis anos, vi uma vez uma estampa magnífica num livro sobre a floresta virgem que se chamava Histórias Vividas. Representava uma jiboia engolindo uma fera.",
          },
          {
            id: "pp-2",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "As jiboias engolem a presa inteira, sem mastigar. Depois não podem mais se mexer e dormem os seis meses da digestão.",
          },
          {
            id: "pp-3",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "Mostrei minha obra-prima às pessoas grandes e perguntei se o meu desenho lhes metia medo. Responderam-me: por que um chapéu faria medo?",
          },
        ],
      },
      {
        id: "pp-ch2",
        title: "Capítulo II — O Encontro no Deserto",
        segments: [
          {
            id: "pp-4",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "Vivi assim sozinho, sem ninguém com quem conversar de verdade, até o dia em que sofri uma pane no deserto do Saara, há seis anos.",
          },
          {
            id: "pp-5",
            speaker: "Pequeno Príncipe",
            voiceId: "principe",
            sfxCues: [{ type: "chime", atWordIndex: 0, label: "Despertar no deserto" }],
            text: "— Por favor... desenha-me um carneiro!",
          },
          {
            id: "pp-6",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "— Hein! — disse eu, levantando-me de um salto, como se tivesse levado um raio. Olhei bem ao redor e vi um homenzinho extraordinário que me examinava com gravidade.",
          },
        ],
      },
      {
        id: "pp-ch3",
        title: "Capítulo III — O Planeta Pequeno",
        segments: [
          {
            id: "pp-7",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "Levei muito tempo para compreender de onde ele vinha. O pequeno príncipe, que me fazia muitas perguntas, parecia nunca ouvir as minhas.",
          },
          {
            id: "pp-8",
            speaker: "Pequeno Príncipe",
            voiceId: "principe",
            text: "— O que é essa coisa? — perguntou ele apontando para o meu avião.",
          },
          {
            id: "pp-9",
            speaker: "Aviador",
            voiceId: "aviador",
            text: "— Não é uma coisa. Ele voa. É um avião. É o meu avião.",
          },
          {
            id: "pp-10",
            speaker: "Pequeno Príncipe",
            voiceId: "principe",
            text: "— Como assim? Você caiu do céu? Ah! Que engraçado! — disse o pequeno príncipe, soltando uma linda risada.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "frankenstein",
    title: "Frankenstein",
    author: "Mary Shelley",
    year: 1818,
    language: "en",
    genre: "Gothic sci-fi",
    synopsis:
      "In Ingolstadt, natural philosopher Victor Frankenstein assembles and animates a living creature, only to flee in horror from what he has made.",
    spineColor: "#263238",
    spineAccent: "#80CBC4",
    coverPalette: ["#152026", "#37474F", "#80CBC4"],
    cast: [
      {
        id: "victor",
        name: "Victor Frankenstein",
        role: "narrator",
        pitch: 0.95,
        rate: 0.96,
        timbre: "warm-baritone",
        description: "Haunted, urgent confession",
        sampleLine: "It was on a dreary night of November that I beheld the accomplishment of my toils.",
        accentColor: "#1F7A5C",
      },
    ],
    chapters: [
      {
        id: "fr-ch5",
        title: "Chapter V — A Dreary Night of November",
        segments: [
          {
            id: "fr-1",
            speaker: "Victor Frankenstein",
            voiceId: "victor",
            sfxCues: [{ type: "rain", atWordIndex: 0, label: "November rain" }],
            text: "It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me.",
          },
          {
            id: "fr-2",
            speaker: "Victor Frankenstein",
            voiceId: "victor",
            text: "It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "time-machine",
    title: "The Time Machine",
    author: "H. G. Wells",
    year: 1895,
    language: "en",
    genre: "Science fiction",
    synopsis:
      "A Victorian inventor pulls a brass lever in his Richmond workshop and accelerates forward through millennia of Earth's future.",
    spineColor: "#5C4018",
    spineAccent: "#FFD66F",
    coverPalette: ["#38240B", "#7A5524", "#FFD66F"],
    cast: [
      {
        id: "traveller",
        name: "Time Traveller",
        role: "narrator",
        pitch: 1.02,
        rate: 1.02,
        timbre: "bright-tenor",
        description: "Crisp Victorian engineer",
        sampleLine: "There are really four dimensions, three which we call the three planes of Space, and a fourth, Time.",
        accentColor: "#B7791F",
      },
    ],
    chapters: [
      {
        id: "tm-ch1",
        title: "Chapter I — The Fourth Dimension",
        segments: [
          {
            id: "tm-1",
            speaker: "Time Traveller",
            voiceId: "traveller",
            sfxCues: [{ type: "chime", atWordIndex: 0, label: "Workshop chronometer" }],
            text: "Clearly, any real body must have extension in four directions: it must have Length, Breadth, Thickness, and Duration. There are really four dimensions.",
          },
        ],
      },
    ],
  }),

  makeBook({
    id: "alice-wonderland",
    title: "Alice's Adventures in Wonderland",
    author: "Lewis Carroll",
    year: 1865,
    language: "en",
    genre: "Fantasy",
    synopsis:
      "Following a waistcoat-wearing White Rabbit down a rabbit-hole, Alice tumbles into a world of riddles and wonder.",
    spineColor: "#3D4C8A",
    spineAccent: "#FDE68A",
    coverPalette: ["#253063", "#5064B8", "#FDE68A"],
    cast: [
      {
        id: "alice-narrator",
        name: "Narrator",
        role: "narrator",
        pitch: 1.05,
        rate: 1.0,
        timbre: "warm-baritone",
        description: "Playful storybook voice",
        sampleLine: "Alice was beginning to get very tired of sitting by her sister on the bank.",
        accentColor: "#463A75",
      },
      {
        id: "white-rabbit",
        name: "White Rabbit",
        role: "character",
        pitch: 1.28,
        rate: 1.15,
        timbre: "bright-tenor",
        description: "Breathless, punctual herald",
        sampleLine: "Oh dear! Oh dear! I shall be too late!",
        accentColor: "#B83280",
      },
    ],
    chapters: [
      {
        id: "al-ch1",
        title: "Chapter I — Down the Rabbit-Hole",
        segments: [
          {
            id: "al-1",
            speaker: "Narrator",
            voiceId: "alice-narrator",
            text: "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.",
          },
          {
            id: "al-2",
            speaker: "White Rabbit",
            voiceId: "white-rabbit",
            sfxCues: [{ type: "footsteps", atWordIndex: 0, label: "Hurried paws" }],
            text: "Oh dear! Oh dear! I shall be late! When a White Rabbit with pink eyes actually took a watch out of its waistcoat-pocket, Alice started to her feet.",
          },
        ],
      },
    ],
  }),
];
