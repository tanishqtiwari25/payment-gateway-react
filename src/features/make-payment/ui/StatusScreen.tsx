import { useEffect, useRef } from 'react';
import { Check, X, Clock3, LoaderCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { usePaymentStore } from '../../../entities/payment';
import { money } from '../../../shared/lib/card';
const content = {
  processing: {
    title: 'Processing your payment',
    text: 'Please keep this page open. We are waiting for the gateway to respond.',
    icon: LoaderCircle,
  },
  success: {
    title: 'Payment successful',
    text: 'Your simulated payment is complete. You can find the details in your transaction history.',
    icon: Check,
  },
  failed: { title: 'Payment unsuccessful', text: 'Your payment could not be completed.', icon: X },
  timeout: {
    title: 'The gateway took too long',
    text: 'We stopped waiting after 6 seconds and cancelled the simulated request.',
    icon: Clock3,
  },
};
export function StatusScreen({ onRetry, onReset }: { onRetry: () => void; onReset: () => void }) {
  const { status, current } = usePaymentStore();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [status]);
  if (status === 'idle' || !current) return null;
  const view = content[status];
  const Icon = view.icon;
  const retryable = status === 'failed' || status === 'timeout';
  return (
    <section className={`status-screen ${status}`} aria-busy={status === 'processing'}>
      <div className="status-symbol">
        <Icon size={32} className={status === 'processing' ? 'spin' : ''} />
      </div>
      <h2 ref={heading} tabIndex={-1}>
        {view.title}
      </h2>
      <p aria-live="polite">{current.reason || view.text}</p>
      <strong className="result-amount">{money(current.amount, current.currency)}</strong>
      <span className="attempt">Attempt {current.attempts} of 3</span>
      <div className="receipt">
        <span>Transaction reference</span>
        <code>{current.id}</code>
        <span>Payment method</span>
        <b>
          {current.cardType} ending in {current.last4}
        </b>
      </div>
      {status === 'processing' ? (
        <div className="waiting-note">
          This usually takes about 2 seconds. Slow requests stop after 6 seconds.
        </div>
      ) : (
        <div className="result-actions">
          {retryable && current.attempts < 3 && (
            <button className="primary" onClick={onRetry}>
              <RotateCcw size={17} />
              Retry payment
            </button>
          )}
          {retryable && current.attempts >= 3 && (
            <p className="error">
              All 3 attempts have been used. Start a new payment to try another card.
            </p>
          )}
          <button className={status === 'success' ? 'primary' : 'secondary'} onClick={onReset}>
            Make a new payment <ArrowRight size={17} />
          </button>
        </div>
      )}
    </section>
  );
}
