export function straightQuotes(text: string) {
  return text.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'");
}

export function clothingTypes(input: string): string[] | null {
  if (!input.trim()) return [];
  const values = input.split(',').map(value => value.trim());
  if (values.some(value => !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1)) {
    return null;
  }
  return [...new Set(values.map(value => String(Number(value))))];
}

export const percentages = ['10%', '20%', '25%'] as const;
