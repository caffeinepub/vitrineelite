export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug);
}

export function parsePrice(priceString: string): bigint | null {
  const parsed = parseFloat(priceString);
  if (isNaN(parsed) || parsed < 0) return null;
  return BigInt(Math.round(parsed * 100));
}
