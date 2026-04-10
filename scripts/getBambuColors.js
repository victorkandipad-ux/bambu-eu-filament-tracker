// getBambuColors.js
// Fetches available filaments from Bambu Lab store
// Returns an array of in-stock product names

const HEADERS = {
  accept: "*/*",
  "accept-language": "es-ES,es;q=0.9",
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "same-origin",
};

async function getBambuColors(bambuurl) {
  const res = await fetch(bambuurl, { method: "GET", headers: HEADERS });
  const text = await res.text();
  const productGroups = extractProductGroups(text);
  const allVariants = productGroups.flatMap(normalizeProductGroup);
  return filterInStockRefills(allVariants);
}

function extractProductGroups(text) {
  const results = [];
  let index = 0;

  while (true) {
    const marker = text.indexOf('"@type": "ProductGroup"', index);
    if (marker === -1) break;

    let start = marker;
    while (text[start] !== "{") start--;

    let depth = 0;
    let end = start;
    for (; end < text.length; end++) {
      if (text[end] === "{") depth++;
      if (text[end] === "}") depth--;
      if (depth === 0) break;
    }

    try {
      const obj = JSON.parse(text.slice(start, end + 1));
      if (isValidProductGroup(obj)) results.push(obj);
    } catch {
      // Skip malformed chunks
    }

    index = end + 1;
  }

  return results;
}

function isValidProductGroup(obj) {
  return (
    obj?.["@type"] === "ProductGroup" &&
    Array.isArray(obj.hasVariant) &&
    obj.hasVariant.some((v) => typeof v.offers?.availability === "string")
  );
}

function normalizeProductGroup(product) {
  return product.hasVariant.map((variant) => {
    const nameParts = (variant.name || "").split(" - ");
    const color = nameParts[1]?.split(" / ")[0] ?? "unknown";

    return {
      name: variant.name || "unknown",
      type: product.name || nameParts[0] || "unknown",
      color,
      sku: variant.sku,
      price: variant.offers?.price ?? null,
      inStock: variant.offers?.availability?.includes("InStock") ?? false,
    };
  });
}

function filterInStockRefills(variants) {
  return variants.filter((v) => v.inStock).map((v) => v.name);
}

export { getBambuColors };