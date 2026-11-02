/**
 * High-performance, anywhere-matching search utility.
 * Supports:
 * - Substring matching from ANY position (prefix, middle, suffix)
 * - Multi-token matching (words separated by whitespace match in any order)
 * - Space-stripped matching (e.g. typing "box3x3" matches "BOX 3x3")
 * - Sinhala & English Unicode case-insensitive matching
 * - Number & barcode character matching
 */

/**
 * Checks whether target fields match a search query from anywhere.
 */
export function matchesAnywhere(
  query: string,
  targetFields: (string | number | null | undefined)[]
): boolean {
  if (!query || !query.trim()) return true;

  const trimmedQuery = query.trim().toLowerCase();
  const tokens = trimmedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  // Build combined string from valid fields
  const combined = targetFields
    .filter((f): f is string | number => f !== null && f !== undefined)
    .map((f) => String(f).toLowerCase())
    .join(' ');

  if (!combined) return false;

  const strippedCombined = combined.replace(/[\s\-_/.]/g, '');

  // Every token must match somewhere in the combined fields or stripped version
  return tokens.every((token) => {
    if (combined.includes(token)) return true;
    const strippedToken = token.replace(/[\s\-_/.]/g, '');
    if (strippedToken.length > 0 && strippedCombined.includes(strippedToken)) {
      return true;
    }
    return false;
  });
}

/**
 * Calculates a relevance score for sorting search results.
 * Higher score = more relevant.
 */
export function scoreMatch(
  query: string,
  primaryFields: {
    exactKey?: string | null;
    no?: string | null;
    barcode?: string | null;
    name?: string | null;
    nameSinhala?: string | null;
    category?: string | null;
  }
): number {
  if (!query || !query.trim()) return 0;
  const q = query.trim().toLowerCase();
  const strippedQ = q.replace(/[\s\-_/.]/g, '');

  // 1. Exact matches (Highest priority)
  if (primaryFields.barcode && primaryFields.barcode.toLowerCase() === q) return 100;
  if (primaryFields.no && String(primaryFields.no).toLowerCase() === q) return 95;
  if (primaryFields.exactKey && primaryFields.exactKey.toLowerCase() === q) return 90;
  if (primaryFields.name && primaryFields.name.toLowerCase() === q) return 85;

  // 2. Starts with / Prefix matches
  if (primaryFields.no && String(primaryFields.no).toLowerCase().startsWith(q)) return 80;
  if (primaryFields.barcode && primaryFields.barcode.toLowerCase().startsWith(q)) return 75;
  if (primaryFields.exactKey && primaryFields.exactKey.toLowerCase().startsWith(q)) return 70;
  if (primaryFields.name && primaryFields.name.toLowerCase().startsWith(q)) return 65;

  // 3. Substring matches anywhere
  let score = 0;
  const tokens = q.split(/\s+/).filter(Boolean);

  const allTexts = [
    primaryFields.exactKey,
    primaryFields.no,
    primaryFields.barcode,
    primaryFields.name,
    primaryFields.nameSinhala,
    primaryFields.category,
  ]
    .filter(Boolean)
    .map((t) => String(t).toLowerCase());

  const combined = allTexts.join(' ');
  const strippedCombined = combined.replace(/[\s\-_/.]/g, '');

  const allTokensMatch = tokens.every(
    (tok) => combined.includes(tok) || (strippedQ.length > 0 && strippedCombined.includes(tok.replace(/[\s\-_/.]/g, '')))
  );

  if (allTokensMatch) {
    score = 40;
    // Boost if matched in searchKey or name
    if (primaryFields.exactKey && primaryFields.exactKey.toLowerCase().includes(q)) score += 15;
    if (primaryFields.name && primaryFields.name.toLowerCase().includes(q)) score += 10;
    if (primaryFields.nameSinhala && primaryFields.nameSinhala.toLowerCase().includes(q)) score += 10;
  }

  return score;
}

