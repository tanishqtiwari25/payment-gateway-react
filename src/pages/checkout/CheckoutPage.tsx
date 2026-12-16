import { ArrowDownLeft, ShieldCheck, LockKeyhole, CircleHelp, ExternalLink } from 'lucide-react';
import { PaymentForm } from '../../features/make-payment';
import { StatusScreen } from '../../features/make-payment';
import { usePayment } from '../../features/make-payment';
import { usePaymentStore } from '../../entities/payment';
import { TransactionHistory } from '../../widgets/transaction-history';
export function CheckoutPage() {
  const status = usePaymentStore((s) => s.status);
  const payment = usePayment();
  return (
    <>
      <header className="site-header">
        <a href="#" className="logo" aria-label="Folio Pay home">
          <span className="logo-symbol">
            <ArrowDownLeft size={25} />
          </span>
          folio<span className="logo-pay">pay</span>
          <span className="sandbox">Sandbox</span>
        </a>
        <a className="header-link" href="#about">
          <CircleHelp size={17} /> How it works <ExternalLink size={13} />
        </a>
      </header>
      <main>
        <div className="page-intro">
          <div>
            <div className="breadcrumb">
              Workspace <span>/</span> Payments
            </div>
            <h1>A simpler way to pay.</h1>
            <p>One secure checkout. Every detail taken care of.</p>
          </div>
          <span className="secure-tag">
            <ShieldCheck size={17} />
            Simulated payment environment
          </span>
        </div>
        <div className="checkout-shell">
          <div className="checkout-bar">
            <span>
              <span className="step-number">1</span>{' '}
              {status === 'idle' ? 'Complete your payment' : 'Payment confirmation'}
            </span>
            <span>
              <LockKeyhole size={14} /> Private by design
            </span>
          </div>
          {status === 'idle' ? (
            <PaymentForm onPay={payment.pay} />
          ) : (
            <StatusScreen onRetry={payment.retry} onReset={payment.reset} />
          )}
        </div>
        <TransactionHistory />
        <details className="about" id="about">
          <summary>How this demo works</summary>
          <p>
            Use test card details only. The simulated gateway succeeds 60% of the time, declines
            25%, and responds slowly 15%. Regular responses take 2 seconds; slow requests are
            cancelled after 6 seconds. Each payment allows up to 3 attempts using the same
            transaction reference. No real payment service is connected.
          </p>
        </details>
      </main>
      <footer>
        <a href="#" className="footer-logo">
          folio pay
        </a>
        <p>Thoughtful payments. Built for peace of mind.</p>
        <span>
          <LockKeyhole size={13} />
          No real money is moved
        </span>
      </footer>
    </>
  );
}
