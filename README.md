# Folio Pay

A React payment gateway assignment with a complete **simulated** payment lifecycle. No payment SDK, backend, real card processing, or money movement is involved. Use test details only.

- [Live application](https://folio-pay-tanishq.netlify.app/)
- [Public GitHub repository](https://github.com/tanishqtiwari25/payment-gateway-react)
- [CI checks](https://github.com/tanishqtiwari25/payment-gateway-react/actions)

## Run locally

Requires Node.js 22.12+ (or Node 24) and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The default is http://127.0.0.1:5173.

```sh
npm test          # validation and gateway tests
npm run test:e2e # browser checks (requires Google Chrome)
npm run build    # strict TypeScript check and production bundle
npm run preview  # serve the production bundle
```

Click **Use demo card** for a valid Visa card, future expiry, amount and security code. Other supported test numbers: Mastercard `5555 5555 5555 4444`; Amex `3782 8224 6310 005` with a four-digit security code. Outcomes are random regardless of test card.

## Feature-Sliced Design

```text
src/
  app/                          # React entry point and global styles
  pages/checkout/               # Checkout page composition
  widgets/transaction-history/  # History table and accessible details dialog
  features/make-payment/
    model/usePayment.ts         # Payment orchestration, abort, retries
    ui/PaymentForm.tsx          # Input collection and field feedback
    ui/StatusScreen.tsx         # Processing and result screens
  entities/payment/
    api/mockGateway.ts          # Abortable randomized gateway service
    model/store.ts              # Zustand lifecycle and persistent history
    ui/CardPreview.tsx          # Live visual representation
  shared/
    lib/                        # Validation, formatting, currency utilities
    types/                      # Shared payment contracts
    ui/Field.tsx                # Labeled accessible input primitive
```

Slices expose public APIs through `index.ts`. Dependencies point down the layers: app → pages → widgets/features → entities → shared. Common type contracts live in shared so shared utilities never depend on a higher layer. Conventional components/hooks/utils/services responsibilities map to FSD's ui/model/lib/api segments, rather than competing top-level folders.

Zustand keeps lifecycle, current transaction, history, selected history item and persistence feedback together with typed actions. It is sufficient for this small flow without reducer boilerplate. Form values remain local; the retry payload exists only in a hook ref for the current session.

## Assignment coverage

| Requirement                | Implementation                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Real-time field validation | Per-field errors after blur, updated while typing; invalid form cannot submit                                                                |
| Card handling              | Four-digit grouping, Visa/Mastercard/Amex detection, Luhn check, brand badge, valid expiry and brand-specific CVV                            |
| Currency and amount        | INR/USD selector, positive amounts, max 1,000,000, two decimal places                                                                        |
| Live preview               | Card number, name, expiry and detected card type                                                                                             |
| Payment lifecycle          | Idle, Processing, Success, Failed, Timeout with distinct results                                                                             |
| Gateway                    | Promise service accepts payload and AbortSignal; 60% success / 25% decline / 15% eight-second response                                       |
| Timeout                    | AbortController cancels at six seconds; service clears its pending timer                                                                     |
| Retries                    | At most three total attempts per transaction; current attempt visible; exhausted retry removed                                               |
| Idempotency                | crypto.randomUUID before the first attempt; same reference passed on retries; history upserted by ID                                         |
| History                    | ID, currency, amount, status, timestamp, attempts and masked card; persists in localStorage; clickable details                               |
| Failures                   | API decline reason is distinct from connection error and timeout messages                                                                    |
| Accessibility              | Visible labels, aria-describedby, aria-invalid, result heading focus, new-payment input focus, native modal focus management, reduced motion |
| Responsive layout          | Desktop split checkout and stacked mobile layout; history scrolls within its container                                                       |
| Double submission          | Synchronous store guard blocks repeated requests before rerender                                                                             |
| Interrupted requests       | Unmount aborts requests; processing records become interrupted timeouts after reload                                                         |
| Storage limitations        | Corrupt history ignored; write failure displays an in-session warning                                                                        |

## Assumptions and limits

- Three attempts means the initial payment plus two retries.
- Current-month expiry remains valid through the end of that month.
- Only supported card networks are accepted; name validation supports Unicode letters.
- History retains the latest 100 transactions in this browser. It is not a server ledger and is not synchronized across tabs or devices.
- Cardholder name, full PAN, CVV and expiry are never persisted. Full details are held temporarily in memory for a retry and released on success, new payment, or unmount. Refreshing does not restore retry credentials: start a new payment after an interruption.
- This frontend simulator cancels its own delayed response. A production system must reconcile an uncertain payment with the server before charging again; this demo makes no production security or PCI compliance claim.
- Google Fonts is optional; system sans-serif is the offline fallback.

## Deployment and submission

The application is ready for static hosting. `vercel.json` and `netlify.toml` supply build settings. On Vercel or Netlify, import the public repository, run `npm run build`, and publish `dist`. No API keys or environment variables are required.

The public repository contains section-based commits and automated CI for formatting, unit tests, production build and browser scenarios. Netlify is configured to build the `main` branch using `npm run build` and publish `dist`.

Do not commit `node_modules`, browser profiles, or test card credentials from real users.

## References

- [Vite documentation](https://vite.dev/guide/)
- [Zustand TypeScript documentation](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript)
