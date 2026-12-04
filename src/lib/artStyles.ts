export const ART_STYLES = [
  "Marvel",
  "Disney",
  "Ghibli",
  "Lego",
  "Toriyama",
  "Chibi / Super Deformed",
  "Ligne Claire",
  "90s Cel-Shaded Anime",
  "CalArts",
  "Ukiyo-e",
  "90s Mecha",
  "Classic Shonen",
  "Shojo",
  "Sanrio",
  "Pokemon",
] as const;

export type ArtStyle = (typeof ART_STYLES)[number];
