import { describe, expect, it } from 'vitest';
import { cardType, formatCard, formatExpiry, validate } from './card';
const valid = {
  name: 'Alex Morgan',
  number: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123',
  amount: '2499.00',
  currency: 'INR' as const,
};
describe('card validation', () => {
  it('validates standard test cards and rejects bad checksums', () => {
    expect(validate(valid, new Date(2026, 11, 16))).toEqual({});
    expect(validate({ ...valid, number: '4242424242424241' }).number).toBeDefined();
  });
  it('detects supported ranges', () => {
    expect(cardType('222100')).toBe('Mastercard');
    expect(cardType('272100')).toBe('Unknown');
    expect(cardType('3782')).toBe('Amex');
    expect(cardType('5555')).toBe('Mastercard');
  });
  it('requires four-digit Amex security codes', () => {
    expect(validate({ ...valid, number: '378282246310005' }).cvv).toBeDefined();
    expect(validate({ ...valid, number: '378282246310005', cvv: '1234' }).cvv).toBeUndefined();
  });
  it('accepts the current expiry month, rejects previous dates', () => {
    expect(validate({ ...valid, expiry: '12/26' }, new Date(2026, 11, 16)).expiry).toBeUndefined();
    expect(validate({ ...valid, expiry: '11/26' }, new Date(2026, 11, 16)).expiry).toBeDefined();
    expect(validate({ ...valid, expiry: '13/30' }).expiry).toBeDefined();
  });
  it('rejects zero, negative, exponent and fractional-cent amounts', () => {
    for (const amount of ['0', '-2', '1e3', '0.001', '1000001', 'NaN'])
      expect(validate({ ...valid, amount }).amount).toBeDefined();
  });
  it('formats numeric fields safely', () => {
    expect(formatCard('4242-4242-4242-4242')).toBe('4242 4242 4242 4242');
    expect(formatExpiry('1230')).toBe('12/30');
  });
});
