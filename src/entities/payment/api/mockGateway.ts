import type { PaymentPayload } from '../model/types';
export type GatewayResult = { status: 'success' } | { status: 'failed'; reason: string };
export function mockGateway(payload: PaymentPayload, signal: AbortSignal): Promise<GatewayResult> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Cancelled', 'AbortError'));
      return;
    }
    const roll = Math.random();
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Cancelled', 'AbortError'));
    };
    const timer = setTimeout(
      () => {
        signal.removeEventListener('abort', abort);
        resolve(
          !payload.transactionId
            ? { status: 'failed', reason: 'Transaction reference is missing.' }
            : roll < 0.6 || roll >= 0.85
              ? { status: 'success' }
              : { status: 'failed', reason: 'Insufficient funds. Try again or use another card.' },
        );
      },
      roll >= 0.85 ? 8000 : 2000,
    );
    signal.addEventListener('abort', abort, { once: true });
  });
}
