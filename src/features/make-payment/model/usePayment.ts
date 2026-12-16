import { useEffect, useRef } from 'react';
import { usePaymentStore } from '../../../entities/payment';
import type { PaymentFields, PaymentPayload, Transaction } from '../../../entities/payment';
import { mockGateway } from '../../../entities/payment';
import { cardType, digits, validate } from '../../../shared/lib/card';
export function usePayment() {
  const payload = useRef<PaymentPayload | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
      payload.current = null;
    };
  }, []);
  async function run(fields?: PaymentFields) {
    const state = usePaymentStore.getState();
    if (state.status === 'processing') return;
    if (fields) {
      if (Object.keys(validate(fields)).length) return;
      payload.current = { ...fields, transactionId: crypto.randomUUID() };
    }
    if (
      !payload.current ||
      (!fields &&
        (!state.current ||
          state.current.attempts >= 3 ||
          !['failed', 'timeout'].includes(state.status)))
    )
      return;
    const data = payload.current;
    const transaction: Transaction = {
      id: data.transactionId,
      amount: Number(data.amount),
      currency: data.currency,
      timestamp: new Date().toISOString(),
      status: 'processing',
      attempts: fields ? 1 : (state.current?.attempts || 0) + 1,
      last4: digits(data.number).slice(-4),
      cardType: cardType(data.number),
    };
    state.update(transaction);
    const request = new AbortController();
    controller.current = request;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      request.abort();
    }, 6000);
    try {
      const result = await mockGateway(data, request.signal);
      if (mounted.current) {
        state.update({ ...transaction, ...result });
        if (result.status === 'success' || transaction.attempts >= 3) payload.current = null;
      }
    } catch {
      if (mounted.current)
        state.update({
          ...transaction,
          status: timedOut ? 'timeout' : 'failed',
          reason: timedOut
            ? 'The gateway did not respond within 6 seconds. You can retry this payment.'
            : 'A connection error interrupted your payment. Please try again.',
        });
    } finally {
      clearTimeout(timer);
      controller.current = null;
    }
  }
  return {
    pay: (fields: PaymentFields) => run(fields),
    retry: () => run(),
    reset: () => {
      payload.current = null;
      usePaymentStore.getState().reset();
    },
  };
}
