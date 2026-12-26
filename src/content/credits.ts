export type Credit = { title: string; by: string; license: string; licenseUrl: string; source: string; use: string };

const bySa4 = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };
const by3 = { license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/" };
const pexels = { license: "Pexels License", licenseUrl: "https://www.pexels.com/license/" };

export const footageCredits: Credit[] = [
  { title: "Traditional fishing festival", by: "Azimronnie", ...bySa4, source: "https://commons.wikimedia.org/wiki/File:Traditional_fishing_festival.webm", use: "Fishing gathering clips and the aerial still in the study walkthrough" },
  { title: "Traditional floating fruits market", by: "Azimronnie", ...bySa4, source: "https://commons.wikimedia.org/wiki/File:Traditional_floating_fruits_market.webm", use: "Floating market clip, Rangamati" },
  { title: "Cinematic BANGLADESH in 4K, Part 1", by: "Nishaan Ahmed", ...by3, source: "https://commons.wikimedia.org/wiki/File:Cinematic_BANGLADESH_in_4K_-_DJI_Mini_2_-_Part_1.webm", use: "River, paddy field, bamboo bridge and city lake clips" },
  { title: "Rikshaw Ride in Dhaka (Gulistan to Bangabhaban)", by: "Lightdn", ...bySa4, source: "https://commons.wikimedia.org/wiki/File:Rikshaw_Ride_in_Dhaka_(Gulistan_to_Bangabhaban).webm", use: "Dhaka street clip" },
];

export const photoCredits: Credit[] = [
  { title: "Aerial view of green fields and train", by: "Zakaria Joy", ...pexels, source: "https://www.pexels.com/photo/aerial-view-of-lush-green-fields-and-train-in-bangladesh-35092865/", use: "Fields and railway" },
  { title: "Boats docked along busy river market in Dhaka", by: "Faisal Ibne Kalam", ...pexels, source: "https://www.pexels.com/photo/boats-docked-along-busy-river-market-in-dhaka-37115827/", use: "River market" },
  { title: "Street market scene in Dhaka", by: "Nazmul Hasan Nahid", ...pexels, source: "https://www.pexels.com/photo/street-market-scene-in-dhaka-bangladesh-37020659/", use: "Street stall" },
  { title: "Serene rural landscape in Chandpur", by: "Adil Ahnaf", ...pexels, source: "https://www.pexels.com/photo/a-dirt-road-leading-to-a-rice-field-20035918/", use: "Rural path" },
  { title: "Rural farmers working in rice fields", by: "Mijanur Rahman Niloy", ...pexels, source: "https://www.pexels.com/photo/rural-farmers-working-in-bangladeshi-rice-fields-30223156/", use: "Rice planting" },
  { title: "Portrait of woman in rural landscape", by: "Capture Point", ...pexels, source: "https://www.pexels.com/photo/portrait-of-woman-in-rural-bangladeshi-landscape-40289976/", use: "Portrait beside kans grass" },
  { title: "Bustling streets of Dhaka’s busy marketplace", by: "Ferdous Hasan", ...pexels, source: "https://www.pexels.com/photo/bustling-streets-of-dhaka-s-busy-marketplace-36525030/", use: "Market street" },
  { title: "Vibrant river market scene in Dhaka", by: "Kabiur Rahman Riyad", ...pexels, source: "https://www.pexels.com/photo/vibrant-river-market-scene-in-dhaka-34546480/", use: "Fruit boats" },
  { title: "Farmers harvesting rice", by: "Adil Ahnaf", ...pexels, source: "https://www.pexels.com/photo/farmers-harvesting-rice-in-bangladeshi-field-35383833/", use: "Rice harvest" },
];
