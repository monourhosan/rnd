/**
 * Looping background footage. Every clip was filmed in Bangladesh and comes from Wikimedia Commons
 * under a Creative Commons licence, so the credit must stay visible (see /credits).
 * "hd" is the 1600 x 900 file used by full-width heroes; "src" is the 960 x 540 file used everywhere else.
 */
export type Clip = { id: string; src: string; hd?: string; poster: string; alt: string; place: string; placeBn?: string; by: string; license: string };

const clip = (id: string, alt: string, place: string, by: string, license: string, hd = false): Clip =>
  ({ id, src: `/video/${id}.mp4`, hd: hd ? `/video/${id}-hd.mp4` : undefined, poster: `/video/posters/${id}.webp`, alt, place, by, license });

export const clips = {
  fishers: clip("fishers", "Men and boys standing waist-deep in a wetland, fishing with bamboo traps", "Winter fishing gathering", "Azimronnie", "CC BY-SA 4.0", true),
  market: clip("market", "Dozens of wooden boats loaded with jackfruit and pineapple fanned out along a river bank", "Floating fruit market, Rangamati", "Azimronnie", "CC BY-SA 4.0", true),
  river: { ...clip("river", "Small passenger boats crossing a wide river at sunset beside a city skyline", "River crossing at dusk", "Nishaan Ahmed", "CC BY 3.0", true), placeBn: "সন্ধ্যায় নদী পারাপার" },
  paddy: clip("paddy", "Bright green paddy fields divided by narrow footpaths, seen from above", "Paddy fields from above", "Nishaan Ahmed", "CC BY 3.0", true),
  gathering: clip("gathering", "People fishing together in shallow water, seen from directly above", "Winter fishing gathering", "Azimronnie", "CC BY-SA 4.0"),
  crowd: clip("crowd", "Hundreds of people spread across a shallow wetland during a fishing gathering", "Winter fishing gathering", "Azimronnie", "CC BY-SA 4.0"),
  bridge: clip("bridge", "Villagers crossing a narrow bamboo bridge over a canal covered in green plants", "Bamboo bridge", "Nishaan Ahmed", "CC BY 3.0"),
  city: clip("city", "Apartment blocks packed around a green lake in a large city, seen from above", "City lake from above", "Nishaan Ahmed", "CC BY 3.0"),
  rickshaws: clip("rickshaws", "Rickshaws, buses and people sharing a crowded street, seen from a rickshaw seat", "Gulistan, Dhaka", "Lightdn", "CC BY-SA 4.0"),
} satisfies Record<string, Clip>;
