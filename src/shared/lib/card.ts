import type { CardType, PaymentFields, Currency } from '../types/payment';
export const digits = (value: string) => value.replace(/\D/g, '');
export function cardType(value: string): CardType {
  const n = digits(value);
  const prefix = Number(n.slice(0, 4));
  if (/^4/.test(n)) return 'Visa';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^5[1-5]/.test(n) || (n.length >= 4 && prefix >= 2221 && prefix <= 2720)) return 'Mastercard';
  return 'Unknown';
}
export const formatCard = (value: string) =>
  digits(value)
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
export const formatExpiry = (value: string) =>
  digits(value)
    .slice(0, 4)
    .replace(/^(\d{2})(\d)/, '$1/$2');
export function luhn(value: string) {
  let total = 0;
  let twice = false;
  for (const digit of digits(value).split('').reverse()) {
    let n = Number(digit);
    if (twice) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    total += n;
    twice = !twice;
  }
  return total > 0 && total % 10 === 0;
}
export function validate(fields: PaymentFields, now = new Date()) {
  const errors: Partial<Record<keyof PaymentFields, string>> = {};
  const brand = cardType(fields.number);
  const n = digits(fields.number);
  if (fields.name.trim().length < 2 || !/^[\p{L} .'-]+$/u.test(fields.name.trim()))
    errors.name = 'Enter the name shown on your card.';
  if (brand === 'Unknown' || n.length !== (brand === 'Amex' ? 15 : 16) || !luhn(n))
    errors.number = 'Enter a valid Visa, Mastercard or Amex number.';
  const [month, year] = fields.expiry.split('/').map(Number);
  if (
    !/^\d{2}\/\d{2}$/.test(fields.expiry) ||
    month < 1 ||
    month > 12 ||
    new Date(2000 + year, month, 1) <= new Date(now.getFullYear(), now.getMonth(), 1)
  )
    errors.expiry = 'Enter a current or future expiry date.';
  if (!new RegExp(`^\\d{${brand === 'Amex' ? 4 : 3}}$`).test(fields.cvv))
    errors.cvv = `Enter ${brand === 'Amex' ? 4 : 3} digits.`;
  if (
    !/^\d+(\.\d{1,2})?$/.test(fields.amount) ||
    Number(fields.amount) <= 0 ||
    Number(fields.amount) > 1000000
  )
    errors.amount = 'Enter an amount from 0.01 to 1,000,000 (up to 2 decimals).';
  return errors;
}
export const money = (value: number, currency: Currency) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(value);
