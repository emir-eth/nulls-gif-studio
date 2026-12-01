import { MAKER } from "./data/maker";

export type Locale = "en" | "tr";

const copy = {
  en: {
    studio: "« gif studio »",
    cast: "Cast",
    castTitle: "« all nulls »",
    castLead: "Three recorded loops, eight new portraits. Every one of them exports.",
    mood: "Mood",
    handle: "X handle",
    make: "Make GIF",
    encoding: "Encoding",
    download: "Download",
    share: "Share on X",
    live: "Live",
    loading: "Loading",
    rec: "REC",
    fresh: "NEW",
    recorded: "Recorded loop. Same files as the handheld.",
    drawn: "No clip yet. This one is drawn from the still, then exported.",
    ready: "Ready. Attach the file when you post.",
    encodeFail: "GIF encode failed. Wait for the loop, then try again.",
    videoFail: "That loop didn't load.",
    notReady: "Still loading the portrait.",
    play: "Play",
    keys: "arrows change null · 1–9 moods",
    unofficial: "Unofficial fan GIF studio for",
    made: "made by",
    exportAlt: "Exported Nulls GIF",
    shareText: (name: string, mood: string, who: string) =>
      [
        `made a « ${name.toLowerCase()} » « ${mood.toLowerCase()} » loop for ${MAKER.nullsTag}`,
        "animated in the gif studio",
        "",
        `by ${MAKER.xTag}`,
        who,
      ].join("\n"),
    moods: {
      idle: { label: "IDLE", blurb: "just chilling. my favorite loop." },
      subway: { label: "SUBWAY", blurb: "night train energy. how i picture nulls." },
      glitch: { label: "GLITCH", blurb: "broken save file look. messy on purpose." },
      dance: { label: "DANCE", blurb: "they gotta bounce. i insisted." },
      signal: { label: "SIGNAL", blurb: "soft pulse. near signal fantasy." },
      archive: { label: "ARCHIVE", blurb: "deep folder. memory orbs. you get it." },
      rain: { label: "RAIN", blurb: "neon rain. the street stays with them." },
      roof: { label: "ROOF", blurb: "rooftop wind. the city is underneath." },
      arcade: { label: "ARCADE", blurb: "cabinet glow. they found a machine." },
    },
  },
  tr: {
    studio: "gif stüdyo",
    cast: "Kadro",
    castTitle: "On bir null",
    castLead: "Üç kayıtlı loop, sekiz yeni portre. Hepsi gif oluyor.",
    mood: "Mood",
    handle: "X kullanıcı adı",
    make: "GIF yap",
    encoding: "Kodlanıyor",
    download: "İndir",
    share: "X'te paylaş",
    live: "Canlı",
    loading: "Yükleniyor",
    rec: "REC",
    fresh: "YENİ",
    recorded: "Kayıtlı loop. Konsoldaki dosyaların aynısı.",
    drawn: "Klip yok henüz. Portreden çizilip gif oluyor.",
    ready: "Hazır. Paylaşırken dosyayı ekle.",
    encodeFail: "Gif olmadı. Loop yüklensin, sonra tekrar bas.",
    videoFail: "Bu loop yüklenmedi.",
    notReady: "Portre hâlâ yükleniyor.",
    play: "Oynat",
    keys: "oklar null değiştirir · 1–9 mood",
    unofficial: "Resmi değil. Fan gif stüdyosu —",
    made: "yapan",
    exportAlt: "Dışa aktarılan Nulls GIF",
    shareText: (name: string, mood: string, who: string) =>
      [
        `${MAKER.nullsTag} için ${name.toLowerCase()} ${mood} loop yaptım`,
        "gif stüdyoda anime ettim",
        "",
        `by ${MAKER.xTag}`,
        who,
      ].join("\n"),
    moods: {
      idle: { label: "IDLE", blurb: "sadece takılıyor. favorim bu." },
      subway: { label: "SUBWAY", blurb: "gece treni enerjisi. nulls'ı böyle hayal ediyorum." },
      glitch: { label: "GLITCH", blurb: "bozuk kayıt dosyası gibi. bilerek dağınık." },
      dance: { label: "DANCE", blurb: "zıplamaları lazım. ısrar ettim." },
      signal: { label: "SIGNAL", blurb: "yumuşak pulse. near sinyal fantezisi." },
      archive: { label: "ARCHIVE", blurb: "derin klasör. memory orb. anladın." },
      rain: { label: "RAIN", blurb: "neon yağmur. sokak onları bırakmıyor." },
      roof: { label: "ROOF", blurb: "çatı rüzgarı. şehir aşağıda." },
      arcade: { label: "ARCADE", blurb: "kabin ışığı. bir makine buldular." },
    },
  },
} as const;

export type Dictionary = (typeof copy)[Locale];

export function dictionary(locale: Locale): Dictionary {
  return copy[locale];
}
