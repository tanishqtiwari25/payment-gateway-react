import { Wifi } from 'lucide-react';
import type { PaymentFields } from '../model/types';
import { cardType } from '../../../shared/lib/card';
export function CardPreview({ fields }: { fields: PaymentFields }) {
  const brand = cardType(fields.number);
  return (
    <div className="bank-card" aria-label="Live card preview">
      <div className="card-top">
        <span>
          folio<span className="card-dot">.</span>
        </span>
        <Wifi size={24} />
      </div>
      <div className="chip">
        <i />
        <i />
        <i />
      </div>
      <p className="card-digits">{fields.number || '•••• •••• •••• ••••'}</p>
      <div className="card-bottom">
        <div>
          <span>Cardholder</span>
          <strong>{fields.name || 'Your name'}</strong>
        </div>
        <div>
          <span>Expires</span>
          <strong>{fields.expiry || 'MM/YY'}</strong>
        </div>
        <b className="card-brand">{brand === 'Unknown' ? 'CARD' : brand}</b>
      </div>
    </div>
  );
}
