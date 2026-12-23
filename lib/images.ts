// Professional imagery for the public site.
// All images are modest interior / still-life photography (no people),
// matching the ladies-only, privacy-first positioning. Generated assets
// live in /public/images — replace with real spa photography when available
// by overwriting the files (keep the same names).

export const IMAGES = {
  hero: {
    src: "/images/hero-lounge.jpg",
    alt: "Elegant emerald and gold relaxation lounge at Haya Ladies Spa with arched doorways and plants",
  },
  treatmentRoom: {
    src: "/images/treatment-room.jpg",
    alt: "Private treatment room with a neatly made massage bed, fresh towels and candles",
  },
  hammam: {
    src: "/images/hammam.jpg",
    alt: "Moroccan hammam with marble benches, emerald tiles, brass bowls and gentle steam",
  },
  detail: {
    src: "/images/spa-detail.jpg",
    alt: "Rolled fresh towels, rose petals, essential oils and a lit candle on a marble tray",
  },
} as const;

export const GALLERY = [
  { ...IMAGES.hero, caption: "The relaxation lounge" },
  { src: "/images/treatment-room.jpg", alt: IMAGES.treatmentRoom.alt, caption: "Private treatment rooms" },
  { src: "/images/hammam.jpg", alt: IMAGES.hammam.alt, caption: "The Moroccan hammam" },
  { src: "/images/spa-detail.jpg", alt: IMAGES.detail.alt, caption: "Sealed fresh linen, every session" },
  { src: "/images/hero-lounge-alt.jpg", alt: "Arched mirrors and gold details in the Haya spa lounge", caption: "Arches, gold and calm" },
  { src: "/images/hammam-alt.jpg", alt: "Steam rising over marble hammam benches with brass bowls", caption: "Steam, marble and brass" },
];

/** Pick a fitting card image for a service by slug/name keywords. */
export function serviceImage(slug: string, name: string) {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes("hammam") || key.includes("moroccan") || key.includes("scrub") || key.includes("steam"))
    return IMAGES.hammam;
  if (key.includes("facial") || key.includes("glow") || key.includes("skin") || key.includes("clean"))
    return IMAGES.detail;
  if (key.includes("massage") || key.includes("body") || key.includes("swedish") || key.includes("aroma"))
    return IMAGES.treatmentRoom;
  return IMAGES.detail;
}

/** Rotating calm imagery for therapist cards (no fake portraits). */
const TEAM_IMAGES = [IMAGES.treatmentRoom, IMAGES.detail, IMAGES.hammam, IMAGES.hero];
export function teamImage(index: number) {
  return TEAM_IMAGES[index % TEAM_IMAGES.length];
}
