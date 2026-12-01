export const MOODS = [
  "idle",
  "subway",
  "glitch",
  "dance",
  "signal",
  "archive",
  "rain",
  "roof",
  "arcade",
] as const;

export type MoodId = (typeof MOODS)[number];
