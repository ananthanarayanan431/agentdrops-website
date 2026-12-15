/**
 * A small imitation of redactllm for the packages page. The real package checks
 * more kinds of data and validates them with checksums.
 */
const KINDS: [label: string, pattern: string][] = [
  ['EMAIL', String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`],
  ['PAN', String.raw`\b[A-Z]{5}\d{4}[A-Z]\b`],
  ['CREDIT_CARD', String.raw`(?<![\w+])\d(?:[ -]?\d){14,15}\b`],
  ['AADHAAR', String.raw`(?<![\w+])[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}\b`],
  ['PHONE', String.raw`(?<!\w)(?:\+\d{1,3}[ -]?)?\d(?:[ -]?\d){9}\b`],
];
const ANY = new RegExp(KINDS.map(([label, pattern]) => `(?<${label}>${pattern})`).join('|'), 'g');

export interface Part {
  text: string;
  masked: boolean;
}

/** Splits text into plain and masked parts. The same value always gets the same placeholder. */
export function mask(text: string): Part[] {
  const parts: Part[] = [];
  const placeholders = new Map<string, string>();
  const counts: Record<string, number> = {};
  let end = 0;
  const plain = (to: number) => {
    if (to > end) parts.push({ text: text.slice(end, to), masked: false });
  };

  for (const match of text.matchAll(ANY)) {
    const [value] = match;
    const label = KINDS.find(([kind]) => match.groups![kind] !== undefined)![0];
    if (!placeholders.has(value)) {
      counts[label] = (counts[label] ?? 0) + 1;
      placeholders.set(value, `<${label}_${counts[label]}>`);
    }
    plain(match.index);
    parts.push({ text: placeholders.get(value)!, masked: true });
    end = match.index + value.length;
  }
  plain(text.length);
  return parts;
}
