/**
 * Extracts the first integer from a UI string.
 * Demoblaze renders prices in several formats: "$700", "$700 *includes tax", "700", "Total: 700".
 */
export function parseAmount(text: string): number {
  const match = text.match(/\d+(?:\.\d+)?/);
  if (!match) {
    throw new Error(`Could not parse an amount from "${text}"`);
  }
  return Number(match[0]);
}
