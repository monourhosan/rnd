import type { Waypoint } from "../lib/route";

/**
 * The example field route on the homepage. The towns are real places on real roads and river crossings, but the
 * line between them is simplified, and the trip and its questions are examples, not a record of completed fieldwork.
 */
export type Stop = { city: string; bn: string; division: string; lat: number; lon: number; questionBn: string; question: string; method: string; labelLeft?: boolean };

export const stops: Stop[] = [
  { city: "Dhaka", bn: "ঢাকা", division: "dhaka", lat: 23.76, lon: 90.39, questionBn: "কাজে যেতে প্রতিদিন আপনার কত সময় লাগে?", question: "How long does it take you to get to work each day?", method: "Short street interviews with commuters" },
  { city: "Sylhet", bn: "সিলেট", division: "sylhet", lat: 24.9, lon: 91.87, questionBn: "অসুস্থ হলে আপনি প্রথমে কার কাছে যান?", question: "When you fall ill, who do you go to first?", method: "Home interviews near the tea gardens" },
  { city: "Chattogram", bn: "চট্টগ্রাম", division: "chattogram", lat: 22.36, lon: 91.8, questionBn: "ফলের দাম শেষ পর্যন্ত কে ঠিক করেন?", question: "Who has the final say on the price of fruit?", method: "Interviews with growers and traders" },
  { city: "Barishal", bn: "বরিশাল", division: "barishal", lat: 22.7, lon: 90.37, questionBn: "বর্ষায় আপনার সন্তান কীভাবে স্কুলে যায়?", question: "How does your child get to school in the rainy season?", method: "Household survey along the rivers" },
  { city: "Khulna", bn: "খুলনা", division: "khulna", lat: 22.82, lon: 89.55, questionBn: "খাবার পানি আনতে আপনাকে কত দূর যেতে হয়?", question: "How far do you go to fetch drinking water?", method: "Group discussions in coastal villages", labelLeft: true },
  { city: "Rajshahi", bn: "রাজশাহী", division: "rajshahi", lat: 24.37, lon: 88.6, questionBn: "আমের মৌসুমের বাড়তি আয় কীভাবে খরচ করেন?", question: "How do you spend the extra income from mango season?", method: "In-depth interviews with orchard families", labelLeft: true },
  { city: "Rangpur", bn: "রংপুর", division: "rangpur", lat: 25.75, lon: 89.25, questionBn: "নতুন বীজ ব্যবহারের সিদ্ধান্ত কীভাবে নিলেন?", question: "How did you decide to try a new seed?", method: "Farm visits and observation" },
  { city: "Mymensingh", bn: "ময়মনসিংহ", division: "mymensingh", lat: 24.75, lon: 90.41, questionBn: "মোবাইলে টাকা পাঠাতে কি ভরসা পান?", question: "Do you trust sending money by phone?", method: "Interviews with small shopkeepers" },
];

/** Towns between one stop and the next. The last leg returns to Dhaka. */
const between: Waypoint[][] = [
  [{ lat: 23.92, lon: 90.72 }, { lat: 24.05, lon: 90.98 }, { lat: 24.28, lon: 91.45 }, { lat: 24.63, lon: 91.68 }],
  [{ lat: 24.48, lon: 91.77 }, { lat: 24.31, lon: 91.73 }, { lat: 23.96, lon: 91.11 }, { lat: 23.46, lon: 91.18 }, { lat: 23.02, lon: 91.4 }, { lat: 22.62, lon: 91.66 }],
  [{ lat: 22.22, lon: 91.7, by: "water" }, { lat: 22.33, lon: 91.4, by: "water" }, { lat: 22.55, lon: 91.0, by: "water" }, { lat: 22.7, lon: 90.65, by: "water" }],
  [{ lat: 22.64, lon: 90.2 }, { lat: 22.58, lon: 89.97 }, { lat: 22.66, lon: 89.79 }],
  [{ lat: 23.17, lon: 89.21 }, { lat: 23.54, lon: 89.17 }, { lat: 23.9, lon: 89.12 }, { lat: 24.13, lon: 89.07 }, { lat: 24.41, lon: 88.99 }],
  [{ lat: 24.41, lon: 88.99 }, { lat: 24.85, lon: 89.37 }, { lat: 25.13, lon: 89.39 }],
  [{ lat: 25.33, lon: 89.54 }, { lat: 25.13, lon: 89.73, by: "water" }, { lat: 24.92, lon: 89.94 }],
  [{ lat: 24.38, lon: 90.38 }, { lat: 24.0, lon: 90.42 }],
];

export const legs: Waypoint[][] = stops.map((stop, i) => {
  const next = stops[(i + 1) % stops.length];
  // The stretch into Barishal is by river too; every other stop is reached by road.
  return [{ lat: stop.lat, lon: stop.lon }, ...between[i], { lat: next.lat, lon: next.lon, by: next.division === "barishal" ? "water" : "road" }];
});
