/**
 * Systematic low-to-high product & model sorting utilities.
 * Ensures every catalog table, showcase, and API listing displays models
 * cleanly from lowest nominal capacity (e.g. 1 Ton -> 1.5 Ton -> 2 Ton ...)
 * up to highest capacity.
 */

/**
 * Extract numeric tonnage from capacity strings such as:
 * "1 Ton", "1.5 ton", "1,5 Ton", "1.5  Ton", "1.5 ton (2*2)", "8 ton", "1.5 / 2.0 Ton".
 * Returns Infinity when unparseable so missing capacities sort last.
 */
export function parseTonnage(tonnage) {
  if (tonnage === null || tonnage === undefined) return Number.POSITIVE_INFINITY;
  if (typeof tonnage === "number") {
    return Number.isFinite(tonnage) ? tonnage : Number.POSITIVE_INFINITY;
  }

  const normalized = String(tonnage)
    .trim()
    .replace(/(\d),(\d)/g, "$1.$2");

  if (!normalized) return Number.POSITIVE_INFINITY;

  // Prefer leading numeric value when capacity string specifies tons/TR (handles "1.5 ton (2*2)" and "1.5 / 2.0 Ton")
  if (/ton|tr\b/i.test(normalized)) {
    const leading = normalized.match(/^\s*(\d+(?:\.\d+)?)/);
    if (leading) return parseFloat(leading[1]);

    const unitMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:tons?|tr\b)/i);
    if (unitMatch) return parseFloat(unitMatch[1]);
  }

  const fallback = normalized.match(/(\d+(?:\.\d+)?)/);
  return fallback ? parseFloat(fallback[1]) : Number.POSITIVE_INFINITY;
}

/**
 * Extract numeric BEE star rating (1..5), or Infinity if none.
 */
export function parseStarRating(starRating) {
  if (!starRating) return Number.POSITIVE_INFINITY;
  const match = String(starRating).match(/(\d+)/);
  return match ? parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
}

function getTechnologyOrder(technology) {
  const upper = String(technology || "").toUpperCase();
  if (upper.includes("FIXED")) return 0;
  if (upper.includes("VARIABLE") || upper.includes("INVERTER")) return 1;
  return 2;
}

/**
 * Comparator ordering products low-to-high by:
 * 1. Nominal Tonnage (ascending: 1 Ton -> 1.5 Ton -> 1.8 Ton -> 2 Ton -> ...)
 * 2. Energy Star Rating (ascending: 1 Star -> 5 Star; unrated last)
 * 3. Technology tier (Fixed Speed before Variable/Inverter)
 * 4. Raw tonnage string (e.g. "(2*2)" before "(3*3)")
 * 5. Natural alphanumeric model/name order
 */
export function compareProductsLowToHigh(a = {}, b = {}) {
  const tonA = parseTonnage(a.tonnage);
  const tonB = parseTonnage(b.tonnage);
  if (tonA !== tonB) return tonA - tonB;

  const starA = parseStarRating(a.starRating);
  const starB = parseStarRating(b.starRating);
  if (starA !== starB) return starA - starB;

  const techA = getTechnologyOrder(a.technology);
  const techB = getTechnologyOrder(b.technology);
  if (techA !== techB) return techA - techB;

  const rawTonA = String(a.tonnage || "").trim().replace(/\s+/g, " ");
  const rawTonB = String(b.tonnage || "").trim().replace(/\s+/g, " ");
  const rawTonCmp = rawTonA.localeCompare(rawTonB, undefined, {
    numeric: true,
    sensitivity: "base",
  });
  if (rawTonCmp !== 0) return rawTonCmp;

  const modelA = String(a.model || a.name || "");
  const modelB = String(b.model || b.name || "");
  return modelA.localeCompare(modelB, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/**
 * Return a new array sorted low-to-high without mutating the source array.
 */
export function sortProductsLowToHigh(items) {
  if (!Array.isArray(items)) return [];
  return [...items].sort(compareProductsLowToHigh);
}
