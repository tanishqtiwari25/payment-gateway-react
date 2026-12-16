import { create } from 'zustand';
import type { PaymentStatus, Transaction } from './types';
const key = 'folio-pay-history-v1';
function read(): Transaction[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (t): t is Transaction =>
          typeof t === 'object' &&
          t !== null &&
          typeof t.id === 'string' &&
          typeof t.amount === 'number' &&
          Number.isFinite(t.amount) &&
          t.amount > 0 &&
          ['INR', 'USD'].includes(t.currency) &&
          ['processing', 'success', 'failed', 'timeout'].includes(t.status) &&
          typeof t.timestamp === 'string' &&
          Number.isFinite(Date.parse(t.timestamp)) &&
          Number.isInteger(t.attempts) &&
          t.attempts >= 1 &&
          t.attempts <= 3 &&
          typeof t.last4 === 'string' &&
          /^\d{4}$/.test(t.last4) &&
          (t.reason === undefined || typeof t.reason === 'string') &&
          ['Visa', 'Mastercard', 'Amex', 'Unknown'].includes(t.cardType),
      )
      .map((t) =>
        t.status === 'processing'
          ? {
              ...t,
              status: 'timeout',
              reason:
                'The page was closed before confirmation. This simulated payment was interrupted.',
            }
          : t,
      );
  } catch {
    return [];
  }
}
interface Store {
  status: PaymentStatus;
  history: Transaction[];
  current: Transaction | null;
  selected: string | null;
  storageError: boolean;
  update: (transaction: Transaction) => void;
  select: (id: string | null) => void;
  reset: () => void;
}
export const usePaymentStore = create<Store>((set) => ({
  status: 'idle',
  history: read(),
  current: null,
  selected: null,
  storageError: false,
  update: (transaction) =>
    set((state) => {
      const history = [transaction, ...state.history.filter((t) => t.id !== transaction.id)].slice(
        0,
        100,
      );
      let storageError = false;
      try {
        localStorage.setItem(key, JSON.stringify(history));
      } catch {
        storageError = true;
      }
      return { current: transaction, status: transaction.status, history, storageError };
    }),
  select: (selected) => set({ selected }),
  reset: () => set({ status: 'idle', current: null }),
}));
