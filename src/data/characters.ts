import type { MoodId } from "./moods";

export interface LoopSet {
  idle: string;
  subway: string;
  glitch: string;
  dance: string;
  signal: string;
  archive: string;
  rain: string;
  roof: string;
  arcade: string;
}

export interface Character {
  id: string;
  name: string;
  src: string;
  accent: string;
  bg: string;
  trait: { en: string; tr: string };
  fresh?: boolean;
  loops?: LoopSet;
}

function loops(id: string): LoopSet {
  return {
    idle: `/characters/loops/${id}-idle.mp4`,
    subway: `/characters/loops/${id}-subway.mp4`,
    glitch: `/characters/loops/${id}-glitch.mp4`,
    dance: `/characters/loops/${id}-dance.mp4`,
    signal: `/characters/loops/${id}-signal.mp4`,
    archive: `/characters/loops/${id}-archive.mp4`,
    rain: `/characters/loops/${id}-rain.mp4`,
    roof: `/characters/loops/${id}-roof.mp4`,
    arcade: `/characters/loops/${id}-arcade.mp4`,
  };
}

export const CHARACTERS: Character[] = [
  {
    id: "laurel",
    name: "LAUREL",
    src: "/characters/laurel.jpg",
    accent: "#26e698",
    bg: "#06281c",
    trait: { en: "wreath, green room", tr: "defne, yeşil oda" },
    loops: loops("laurel"),
  },
  {
    id: "goggles",
    name: "GOGGLES",
    src: "/characters/goggles.jpg",
    accent: "#2ee6a0",
    bg: "#04241c",
    trait: { en: "round lenses", tr: "yuvarlak cam" },
    loops: loops("goggles"),
  },
  {
    id: "cap",
    name: "CAP",
    src: "/characters/cap.jpg",
    accent: "#7b5cff",
    bg: "#140c2e",
    trait: { en: "cap and crest", tr: "şapka ve arma" },
    loops: loops("cap"),
  },
  {
    id: "stripe",
    name: "STRIPE",
    src: "/characters/HYdcY-gW0AAA4su.jpg",
    accent: "#ff4f9a",
    bg: "#2a1020",
    trait: { en: "band and blue glass", tr: "bant ve mavi cam" },
    fresh: true,
    loops: loops("stripe"),
  },
  {
    id: "prism",
    name: "PRISM",
    src: "/characters/HYaEfWrbgAALbnC.jpg",
    accent: "#3ef0d2",
    bg: "#042826",
    trait: { en: "iridescent visor", tr: "gökkuşağı visör" },
    fresh: true,
    loops: loops("prism"),
  },
  {
    id: "ivory",
    name: "IVORY",
    src: "/characters/HYaEf5maAAAuc0l.jpg",
    accent: "#4d74ff",
    bg: "#071433",
    trait: { en: "cream tee, blue room", tr: "krem tişört, mavi oda" },
    fresh: true,
    loops: loops("ivory"),
  },
  {
    id: "mohawk",
    name: "MOHAWK",
    src: "/characters/HYaEgT7aEAAmDAX.jpg",
    accent: "#ff2a3c",
    bg: "#2a0608",
    trait: { en: "magenta visor", tr: "mor vizör" },
    fresh: true,
    loops: loops("mohawk"),
  },
  {
    id: "hopper",
    name: "HOPPER",
    src: "/characters/HYaEgoMbIAE5clS.jpg",
    accent: "#c6f25a",
    bg: "#241404",
    trait: { en: "long ears, lime glass", tr: "uzun kulak, lime cam" },
    fresh: true,
    loops: loops("hopper"),
  },
  {
    id: "gold",
    name: "GOLD",
    src: "/characters/HXbZVxRasAAZJby.jpg",
    accent: "#ffc83d",
    bg: "#10233d",
    trait: { en: "gold plate", tr: "altın zırh" },
    fresh: true,
    loops: loops("gold"),
  },
  {
    id: "neon",
    name: "NEON",
    src: "/characters/HX5VUYoaYAANsXN.jpg",
    accent: "#ff4b1f",
    bg: "#14060c",
    trait: { en: "neon outline", tr: "neon kontur" },
    fresh: true,
    loops: loops("neon"),
  },
  {
    id: "beanie",
    name: "BEANIE",
    src: "/characters/HX-xm3nXsAAp7pG.jpg",
    accent: "#3cefff",
    bg: "#041824",
    trait: { en: "beanie, cyan glow", tr: "bere, camgöbeği ışık" },
    fresh: true,
    loops: loops("beanie"),
  },
];

export function getCharacter(id: string): Character {
  const found = CHARACTERS.find((character) => character.id === id);
  if (!found) throw new Error(`Unknown character: ${id}`);
  return found;
}

export function loopSrc(character: Character, mood: MoodId): string | null {
  return character.loops?.[mood] ?? null;
}
