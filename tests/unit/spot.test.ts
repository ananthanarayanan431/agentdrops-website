import { describe, expect, it } from 'vitest';
import { summary } from '@/lib/spot';

describe('summary', () => {
  it.each([
    [{ missed: 0, blocked: 0 }, 'You caught both mistakes. Now picture 2,000 replies a month.'],
    [{ missed: 1, blocked: 0 }, 'You sent 1 wrong reply.'],
    [{ missed: 2, blocked: 3 }, 'You sent 2 wrong replies and stopped 3 good replies.'],
    [{ missed: 0, blocked: 1 }, 'You caught both mistakes and stopped 1 good reply.'],
  ])('describes %o', (score, text) => {
    expect(summary({ wrong: 2, ...score })).toBe(text);
  });
});
