// checkSpoolAvailability.js
// Reads preferences.json and compares against available spools from getBambuColors.js
// Outputs a pass/fail for each preferred spool

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getBambuColors } from "./getBambuColors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const normalize = (str) =>
  str
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace("1kg", "1 kg")
    .replace("bamboo", "bambu")
    .trim();

async function checkAvailability() {
  const preferencesPath = path.join(__dirname, "preferences.json");
  const { preferences } = JSON.parse(fs.readFileSync(preferencesPath, "utf-8"));
  const urlsPath = path.join(__dirname, "filamentUrls.json");
  const { filamentUrls } = JSON.parse(fs.readFileSync(urlsPath, "utf-8"));

  let totalColors = [];
  for (const [key, url] of Object.entries(filamentUrls)) {
    const filamentColors = await getBambuColors(url);
    totalColors.push(filamentColors);
  }

  let flatColors = totalColors.flat().map(normalize);
  let passedPreferences = preferences.filter((e) =>
    flatColors.includes(normalize(e))
  );

  console.log(passedPreferences);
  return passedPreferences;
}

// Function to get all available stock
async function getAllAvailableStock() {
  const urlsPath = path.join(__dirname, "filamentUrls.json");
  const { filamentUrls } = JSON.parse(fs.readFileSync(urlsPath, "utf-8"));

  const allStock = {};
  for (const [type, url] of Object.entries(filamentUrls)) {
    const colors = await getBambuColors(url);
    allStock[type] = colors;
  }

  return allStock;
}

// Function to check which preferences are available
async function checkPreferencesAvailability(preferences) {
  const urlsPath = path.join(__dirname, "filamentUrls.json");
  const { filamentUrls } = JSON.parse(fs.readFileSync(urlsPath, "utf-8"));

  let allColors = [];
  for (const [key, url] of Object.entries(filamentUrls)) {
    const filamentColors = await getBambuColors(url);
    allColors.push(...filamentColors);
  }

  const normalizedAll = allColors.map(normalize);

  return preferences.map(pref => ({
    name: pref,
    available: normalizedAll.includes(normalize(pref))
  }));
}

export { checkAvailability, getAllAvailableStock, checkPreferencesAvailability };