import type { Waypoint } from "../lib/route";
import type { DistrictId } from "./districts";

/**
 * The example market study on the Services page. The towns are real places on real roads, simplified, but the product, the trip,
 * the questions and every number are invented. The page says so; keep that wording if you change the content.
 */
export type AnswerPicture = "choice" | "shelf" | "words" | "stars" | "packs" | "price";
export type MarketStop = { city: string; bn: string; district: DistrictId; lat: number; lon: number; questionBn: string; question: string; method: string; answer: AnswerPicture; wouldBuy: number; labelLeft?: boolean };

/** Shoppers asked at every stop. */
export const shoppersPerStop = 150;

/** "wouldBuy" is the invented share of shoppers, in percent, who would buy the product. */
export const marketStops: MarketStop[] = [
  { city: "Dhaka", bn: "ঢাকা", district: "dhaka", lat: 23.76, lon: 90.39, questionBn: "বাজারে এলে কোন জুসটা বেশি কেনেন?", question: "Which juice do you usually buy at the market?", method: "Shopper survey in a city market", answer: "choice", wouldBuy: 48 },
  { city: "Cumilla", bn: "কুমিল্লা", district: "cumilla", lat: 23.46, lon: 91.18, questionBn: "সপ্তাহে কত বোতল জুস বিক্রি হয়?", question: "How many bottles of juice do you sell in a week?", method: "Shelf counts in neighbourhood shops", answer: "shelf", wouldBuy: 57 },
  { city: "Chattogram", bn: "চট্টগ্রাম", district: "chattogram", lat: 22.36, lon: 91.8, questionBn: "দোকানে নতুন পণ্য তোলার আগে কী দেখেন?", question: "What do you look at before you stock a new product?", method: "Interviews with wholesalers", answer: "words", wouldBuy: 52 },
  { city: "Jashore", bn: "যশোর", district: "jashore", lat: 23.17, lon: 89.21, questionBn: "স্বাদটা কেমন লাগল?", question: "How did you like the taste?", method: "Taste test with families", answer: "stars", wouldBuy: 66, labelLeft: true },
  { city: "Bogura", bn: "বগুড়া", district: "bogura", lat: 24.85, lon: 89.37, questionBn: "কোন প্যাকেটটা আগে চোখে পড়ল?", question: "Which pack caught your eye first?", method: "Group discussion about the pack", answer: "packs", wouldBuy: 71, labelLeft: true },
  { city: "Tangail", bn: "টাঙ্গাইল", district: "tangail", lat: 24.25, lon: 89.92, questionBn: "দাম ২৫ টাকা হলে কিনবেন?", question: "Would you buy it for 25 taka?", method: "Price test at a weekly market", answer: "price", wouldBuy: 61, labelLeft: true },
];

/** Towns between one stop and the next. The last leg returns to Dhaka. */
const between: Waypoint[][] = [
  [{ lat: 23.7, lon: 90.52 }, { lat: 23.53, lon: 90.72 }, { lat: 23.48, lon: 90.98 }],
  [{ lat: 23.02, lon: 91.4 }, { lat: 22.77, lon: 91.57 }, { lat: 22.62, lon: 91.66 }],
  // Back past Feni and Lakshmipur, over the Meghna by ferry near Chandpur, then west through Madaripur and Narail.
  [{ lat: 22.62, lon: 91.66 }, { lat: 22.98, lon: 91.38 }, { lat: 22.94, lon: 91.1 }, { lat: 22.94, lon: 90.83 }, { lat: 23.15, lon: 90.65 }, { lat: 23.18, lon: 90.5, by: "water" }, { lat: 23.21, lon: 90.35 }, { lat: 23.17, lon: 90.19 }, { lat: 23.2, lon: 89.72 }, { lat: 23.17, lon: 89.5 }],
  [{ lat: 23.54, lon: 89.17 }, { lat: 23.9, lon: 89.12 }, { lat: 24.07, lon: 89.03 }, { lat: 24.41, lon: 88.99 }, { lat: 24.5, lon: 89.14 }],
  // Over the Jamuna Bridge.
  [{ lat: 24.67, lon: 89.42 }, { lat: 24.42, lon: 89.55 }, { lat: 24.4, lon: 89.78 }],
  [{ lat: 24.1, lon: 90.1 }, { lat: 24.05, lon: 90.23 }, { lat: 23.86, lon: 90.27 }],
];

export const marketLegs: Waypoint[][] = marketStops.map((stop, i) => {
  const next = marketStops[(i + 1) % marketStops.length];
  return [{ lat: stop.lat, lon: stop.lon }, ...between[i], { lat: next.lat, lon: next.lon }];
});