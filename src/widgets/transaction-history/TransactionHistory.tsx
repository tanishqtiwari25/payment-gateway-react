import { useEffect, useRef } from 'react';
import { ArrowUpRight, History, X, ReceiptText } from 'lucide-react';
import { usePaymentStore } from '../../entities/payment';
import { money } from '../../shared/lib/card';
const date = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
export function TransactionHistory() {
  const { history, selected, select, storageError } = usePaymentStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const transaction = history.find((t) => t.id === selected);
  useEffect(() => {
    if (transaction) {
      dialog.current?.showModal();
      close.current?.focus();
    } else dialog.current?.close();
  }, [transaction]);
  return (
    <section className="history-section" id="history">
      <div className="history-heading">
        <div>
          <h2>
            <History size={20} />
            Transaction history
          </h2>
          <p>Your recent payments, all in one place.</p>
        </div>
        <span className="count">
          {history.length} {history.length === 1 ? 'transaction' : 'transactions'}
        </span>
      </div>
      {storageError && (
        <p role="alert" className="error">
          Browser storage is unavailable. History will only last for this session.
        </p>
      )}
      {history.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Date & time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {history.map((t) => (
                <tr key={t.id}>
                  <td>
                    <button className="transaction-link" onClick={() => select(t.id)}>
                      <span className="transaction-icon">
                        <ReceiptText size={18} />
                      </span>
                      <span>
                        <b>{t.id.slice(0, 8)}</b>
                        <small>
                          {t.cardType} •••• {t.last4}
                        </small>
                      </span>
                    </button>
                  </td>
                  <td>{date(t.timestamp)}</td>
                  <td className="table-amount">{money(t.amount, t.currency)}</td>
                  <td>
                    <span className={`status-badge ${t.status}`}>
                      {t.status === 'processing'
                        ? 'Processing'
                        : t.status === 'timeout'
                          ? 'Timed out'
                          : t.status === 'success'
                            ? 'Successful'
                            : 'Failed'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="detail-button"
                      onClick={() => select(t.id)}
                      aria-label={`View transaction ${t.id}`}
                    >
                      <ArrowUpRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-history">
          <span>
            <ReceiptText size={26} />
          </span>
          <div>
            <h3>A fresh start</h3>
            <p>Your first payment will appear here. History is saved in this browser.</p>
          </div>
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={() => select(null)}
        onClose={() => {
          if (selected) select(null);
        }}
        aria-labelledby="detail-title"
      >
        <div className="dialog-top">
          <h2 id="detail-title">Transaction details</h2>
          <button
            ref={close}
            className="detail-button"
            aria-label="Close transaction details"
            onClick={() => select(null)}
          >
            <X />
          </button>
        </div>
        {transaction && (
          <dl className="detail-list">
            <dt>Reference</dt>
            <dd className="break">{transaction.id}</dd>
            <dt>Amount</dt>
            <dd>{money(transaction.amount, transaction.currency)}</dd>
            <dt>Status</dt>
            <dd>{transaction.status}</dd>
            <dt>Attempts</dt>
            <dd>{transaction.attempts} of 3</dd>
            <dt>Last attempt</dt>
            <dd>{new Date(transaction.timestamp).toLocaleString()}</dd>
            <dt>Card</dt>
            <dd>
              {transaction.cardType} ending in {transaction.last4}
            </dd>
            {transaction.reason && (
              <>
                <dt>Message</dt>
                <dd>{transaction.reason}</dd>
              </>
            )}
          </dl>
        )}
      </dialog>
    </section>
  );
}
