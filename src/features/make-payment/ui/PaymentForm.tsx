import { useState } from 'react';
import { ArrowRight, LockKeyhole, CreditCard, FlaskConical } from 'lucide-react';
import type { PaymentFields } from '../../../entities/payment';
import { Field } from '../../../shared/ui/Field';
import { CardPreview } from '../../../entities/payment';
import {
  cardType,
  digits,
  formatCard,
  formatExpiry,
  money,
  validate,
} from '../../../shared/lib/card';
const initial: PaymentFields = {
  name: '',
  number: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};
export function PaymentForm({ onPay }: { onPay: (fields: PaymentFields) => void }) {
  const [fields, setFields] = useState(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof PaymentFields, boolean>>>({});
  const errors = validate(fields);
  const brand = cardType(fields.number);
  const valid = Object.keys(errors).length === 0;
  function change(key: keyof PaymentFields, value: string) {
    setFields((f) => ({ ...f, [key]: value }));
  }
  function blur(key: keyof PaymentFields) {
    setTouched((t) => ({ ...t, [key]: true }));
  }
  function sample() {
    setFields({
      name: 'Alex Morgan',
      number: '4242 4242 4242 4242',
      expiry: `12/${String((new Date().getFullYear() + 2) % 100).padStart(2, '0')}`,
      cvv: '123',
      amount: '2499.00',
      currency: 'INR',
    });
    setTouched({});
  }
  return (
    <div className="checkout-grid">
      <section className="form-panel">
        <div className="section-heading">
          <span className="icon-tile">
            <CreditCard size={21} />
          </span>
          <div>
            <h2>Payment details</h2>
            <p>Enter your card information to continue.</p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) {
              onPay(fields);
              setFields(initial);
            }
          }}
          noValidate
        >
          <Field
            id="name"
            label="Cardholder name"
            placeholder="Full name on card"
            autoComplete="cc-name"
            autoFocus
            value={fields.name}
            onChange={(e) => change('name', e.target.value)}
            onBlur={() => blur('name')}
            error={touched.name ? errors.name : undefined}
            maxLength={80}
          />
          <div className="card-input">
            <Field
              id="number"
              label="Card number"
              placeholder="0000 0000 0000 0000"
              autoComplete="cc-number"
              inputMode="numeric"
              value={fields.number}
              onChange={(e) => change('number', formatCard(e.target.value))}
              onBlur={() => blur('number')}
              error={touched.number ? errors.number : undefined}
            />
            <span className="brand-badge">{brand === 'Unknown' ? 'VISA / MC / AMEX' : brand}</span>
          </div>
          <div className="two-fields">
            <Field
              id="expiry"
              label="Expiry date"
              placeholder="MM/YY"
              autoComplete="cc-exp"
              inputMode="numeric"
              value={fields.expiry}
              onChange={(e) => change('expiry', formatExpiry(e.target.value))}
              onBlur={() => blur('expiry')}
              error={touched.expiry ? errors.expiry : undefined}
            />
            <Field
              id="cvv"
              label="Security code"
              placeholder={brand === 'Amex' ? '4 digits' : '3 digits'}
              autoComplete="cc-csc"
              inputMode="numeric"
              type="password"
              maxLength={4}
              value={fields.cvv}
              onChange={(e) => change('cvv', digits(e.target.value).slice(0, 4))}
              onBlur={() => blur('cvv')}
              error={touched.cvv ? errors.cvv : undefined}
            />
          </div>
          <div className="amount-section">
            <div className="amount-heading">
              <label htmlFor="amount">Payment amount</label>
              <label className="currency-label" htmlFor="currency">
                Currency{' '}
                <select
                  id="currency"
                  value={fields.currency}
                  onChange={(e) => change('currency', e.target.value)}
                >
                  <option value="INR">INR ₹</option>
                  <option value="USD">USD $</option>
                </select>
              </label>
            </div>
            <div className="amount-input">
              <span>{fields.currency === 'INR' ? '₹' : '$'}</span>
              <input
                id="amount"
                inputMode="decimal"
                placeholder="0.00"
                value={fields.amount}
                aria-invalid={touched.amount && !!errors.amount}
                aria-describedby={touched.amount && errors.amount ? 'amount-error' : undefined}
                onChange={(e) => change('amount', e.target.value)}
                onBlur={() => blur('amount')}
              />
            </div>
            {touched.amount && errors.amount && (
              <span id="amount-error" className="error">
                {errors.amount}
              </span>
            )}
          </div>
          <button className="primary pay-button" disabled={!valid} type="submit">
            <LockKeyhole size={17} />
            <span>
              {valid ? `Pay ${money(Number(fields.amount), fields.currency)}` : 'Pay securely'}
            </span>
            <ArrowRight size={18} />
          </button>
          <p className="form-footnote">Demo payment only. No money will be charged.</p>
        </form>
      </section>
      <aside className="preview-panel">
        <div className="preview-title">
          <span>Card preview</span>
          <span className="live-dot">Live</span>
        </div>
        <CardPreview fields={fields} />
        <div className="preview-note">
          <LockKeyhole size={18} />
          <div>
            <strong>Your details stay in this session</strong>
            <p>Card numbers and security codes are never saved to transaction history.</p>
          </div>
        </div>
        <div className="demo-box">
          <FlaskConical size={21} />
          <h3>Take it for a test drive</h3>
          <p>Use a sample card to explore the payment flow. Results are simulated.</p>
          <button type="button" className="sample-button" onClick={sample}>
            Use demo card <ArrowRight size={16} />
          </button>
        </div>
        <div className="accepted">
          <span>Accepted cards</span>
          <div>
            <b>VISA</b>
            <span className="mastercard">
              <i />
              <i />
            </span>
            <b className="amex">AMEX</b>
          </div>
        </div>
      </aside>
    </div>
  );
}
