/**
 * Normalizes station names and search queries so lookups are insensitive
 * to case, accents/diacritics, punctuation (hyphens, apostrophes), and zero-width chars.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .toLowerCase()
    .replace(/['’`\-–—_.]/g, ' ')
    .replace(/\bst\b/g, 'saint')
    .replace(/\bste\b/g, 'sainte')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns true if a station name matches a user search query regardless of
 * case, accents, hyphens, or spacing variations.
 */
export function matchesStationQuery(stationName: string, query: string): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return true;

  const normName = normalizeSearchText(stationName);
  if (normName.includes(normQuery)) return true;

  const tokens = normQuery.split(' ');
  if (tokens.every(token => normName.includes(token))) return true;

  return normName.replace(/ /g, '').includes(normQuery.replace(/ /g, ''));
}

/**
 * Compares two station names ignoring case, accents, punctuation, and invisible chars.
 */
export function isSameStationName(a: string, b: string): boolean {
  return normalizeSearchText(a) === normalizeSearchText(b);
}
