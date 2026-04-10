import path from 'path';
import { fileURLToPath } from 'url';
import { getBambuColors } from '../../../scripts/getBambuColors.js';
import filamentUrls from '../../../scripts/filamentUrls.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Spanish to English translations for common terms
const translations = {
  'blanco jade': 'jade white',
  'plata': 'silver',
  'gris': 'grey',
  'gris claro': 'light grey',
  'gris oscuro': 'dark grey',
  'negro': 'black',
  'rojo': 'red',
  'magenta': 'magenta',
  'rosa': 'pink',
  'rosa intenso': 'hot pink',
  'rojo granate': 'maroon',
  'naranja': 'orange',
  'naranja calabaza': 'pumpkin orange',
  'amarillo': 'yellow',
  'dorado': 'gold',
  'amarillo girasol': 'sunflower yellow',
  'verde bambu': 'bambu green',
  'verde muérdago': 'mistletoe green',
  'verde brillante': 'bright green',
  'azul': 'blue',
  'azul grisáceo': 'grey blue',
  'cian': 'cyan',
  'azul cobalto': 'cobalt blue',
  'turquesa': 'turquoise',
  'púrpura': 'purple',
  'púrpura': 'purple',
  'púrpura índigo': 'indigo purple',
  'marrón': 'brown',
  'bronce': 'bronze',
  'marrón cocoa': 'cocoa brown',
  'beige': 'beige',
  'filamento con carrete': 'filament with spool',
  'rellenar': 'refill',
  'blanco marfil': 'ivory white',
  'blanco hueso': 'bone white',
  'marrón latte': 'latte brown',
  'tan desierto': 'desert tan',
  'negro carbón': 'charcoal black',
  'gris ceniza': 'ash grey',
  'gris nardo': 'slate grey',
  'rosa sakura': 'sakura pink',
  'lila púrpura': 'lilac purple',
  'ciruela': 'plum',
  'rojo escarlata': 'scarlet red',
  'rojo oscuro': 'dark red',
  'terracota': 'terracotta',
  'naranja mandarina': 'tangerine',
  'amarillo limón': 'lemon yellow',
  'verde pasto': 'grass green',
  'verde manzana': 'apple green',
  'verde oscuro': 'dark green',
  'azul hielo': 'ice blue',
  'azul cielo': 'sky blue',
  'azul marino': 'navy blue',
  'azul oscuro': 'dark blue',
  'fibra de carbono': 'carbon fiber',
  'transparente': 'transparent',
  'translúcido': 'translucent',
  'verde agua': 'aqua green',
  'olivo': 'olive',
  'neón': 'neon',
  'cian claro': 'light cyan',
  'frozen': 'frozen',
  'blaze': 'blaze',
  'bamboo': 'bambu',
};

const normalize = (str) => {
  let normalized = str
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace('1kg', '1 kg')
    .replace(/\(.*?\)/g, '') // Remove SKU numbers like (10100)
    .replace(/\//g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Apply translations
  for (const [spanish, english] of Object.entries(translations)) {
    normalized = normalized.replace(new RegExp(spanish, 'gi'), english);
  }

  return normalized;
};

let cachedStock = null;
let lastFetchTime = 0;
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

async function fetchAllStock(useCache = true) {
  const now = Date.now();

  if (useCache && cachedStock && now - lastFetchTime < CACHE_TTL) {
    return cachedStock;
  }

  console.log('Fetching stock from Bambu Lab store...');
  const allStock = {};

  for (const [type, url] of Object.entries(filamentUrls.filamentUrls)) {
    try {
      console.log(`Fetching ${type}...`);
      const colors = await getBambuColors(url);
      allStock[type] = colors;
      console.log(`  Found ${colors.length} items for ${type}`);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error.message);
      allStock[type] = [];
    }
  }

  cachedStock = allStock;
  lastFetchTime = now;

  console.log('Stock fetch complete');
  return allStock;
}

function clearStockCache() {
  cachedStock = null;
  lastFetchTime = 0;
}

async function getAllAvailableItems() {
  const stock = await fetchAllStock();
  const allItems = [];

  for (const [type, items] of Object.entries(stock)) {
    for (const item of items) {
      allItems.push({
        type,
        name: item,
        normalizedName: normalize(item),
      });
    }
  }

  return allItems;
}

async function checkPreferencesAvailability(preferences) {
  console.log('Checking availability for preferences:', preferences);
  const allItems = await getAllAvailableItems();
  const availableNames = new Set(allItems.map(item => item.normalizedName));

  console.log('Available items count:', availableNames.size);

  const results = preferences.map(pref => {
    const normalized = normalize(pref);
    const available = availableNames.has(normalized);
    console.log(`  "${pref}" -> "${normalized}": ${available ? 'FOUND' : 'NOT FOUND'}`);
    return {
      name: pref,
      normalizedName: normalized,
      available,
    };
  });

  return results;
}

async function getMatchingPreferences(preferences) {
  const results = await checkPreferencesAvailability(preferences);
  return results.filter(r => r.available);
}

export { fetchAllStock, getAllAvailableItems, checkPreferencesAvailability, getMatchingPreferences, clearStockCache };