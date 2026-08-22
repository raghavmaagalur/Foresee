/*
 * Runtime configuration — the four props the design exposes, with the design's
 * own defaults.
 *
 * tmdbApiKey is a free, read-only TMDB v3 key. It ships with the site because
 * the app talks to TMDB straight from the browser: any key put here is visible
 * to anyone who opens devtools, whether or not it is also in this repo. Swap it
 * for your own from https://www.themoviedb.org/settings/api if you'd rather not
 * share quota. Leave it empty and the site still works — every card falls back
 * to its painted type card and the catalogue stays at the 36 seeded films.
 */
window.FORESEE_CONFIG = {
  tmdbApiKey: "9917266528dbf36ec4885668c8ecab50",

  // "Cover photo with painted fallback" | "Painted type cards only"
  artStyle: "Cover photo with painted fallback",

  // Rows of results shown before "show more" (2–10).
  resultRows: 5,

  // family | partner | friends | solo | kids | parents
  defaultContext: "solo"
};
