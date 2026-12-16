export type CardType = 'Visa' | 'Mastercard' | 'Amex' | 'Unknown';
export type Currency = 'INR' | 'USD';
export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';
export interface PaymentFields {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}
export interface PaymentPayload extends PaymentFields {
  transactionId: string;
}
export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  timestamp: string;
  attempts: number;
  last4: string;
  cardType: CardType;
  reason?: string;
}
