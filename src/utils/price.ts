/**
 * Extracts the numeric amount from a price label.
 * Examples: "$29.99" -> 29.99, "Item total: $39.98" -> 39.98, "Tax: $3.20" -> 3.2
 */
export function parsePrice(text: string): number {
  const match = text.match(/\$?(\d+(?:\.\d+)?)\s*$/);
  if (!match) {
    throw new Error(`Could not parse a price from "${text}"`);
  }
  return Number(match[1]);
}

/** Rounds to 2 decimal places, the way the site displays money. */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
