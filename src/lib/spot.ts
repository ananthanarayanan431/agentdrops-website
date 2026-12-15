/** Sums up the lab page exercise. */
export interface Score {
  /** Wrong replies in the set. */
  wrong: number;
  /** Wrong replies the visitor sent. */
  missed: number;
  /** Good replies the visitor stopped. */
  blocked: number;
}

const count = (n: number, kind: string) => `${n} ${kind} ${n === 1 ? 'reply' : 'replies'}`;

export function summary({ wrong, missed, blocked }: Score): string {
  const all = wrong === 2 ? 'both' : `all ${wrong}`;
  const alsoBlocked = blocked ? ` and stopped ${count(blocked, 'good')}` : '';
  if (missed) return `You sent ${count(missed, 'wrong')}${alsoBlocked}.`;
  if (blocked) return `You caught ${all} mistakes${alsoBlocked}.`;
  return `You caught ${all} mistakes. Now picture 2,000 replies a month.`;
}
