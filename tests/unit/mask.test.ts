import { describe, expect, it } from 'vitest';
import { mask } from '@/lib/mask';

const masked = (text: string) =>
  mask(text)
    .map((p) => p.text)
    .join('');

describe('mask', () => {
  it.each([
    ['mail ravi@example.com.', 'mail <EMAIL_1>.'],
    ['call 98450 12345', 'call <PHONE_1>'],
    ['call +91 98450 12345 now', 'call <PHONE_1> now'],
    ['Aadhaar 2345 6789 0124', 'Aadhaar <AADHAAR_1>'],
    ['PAN ABCDE1234F', 'PAN <PAN_1>'],
    ['card 4111 1111 1111 1111', 'card <CREDIT_CARD_1>'],
    ['order 4521 for 3 chairs', 'order 4521 for 3 chairs'],
    ['', ''],
  ])('%s', (text, expected) => {
    expect(masked(text)).toBe(expected);
  });

  it('numbers different values and reuses the number for a repeat', () => {
    expect(masked('a@x.com b@x.com a@x.com')).toBe('<EMAIL_1> <EMAIL_2> <EMAIL_1>');
  });
});
