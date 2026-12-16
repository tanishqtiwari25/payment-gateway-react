import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CheckoutPage } from '../pages/checkout';
import './styles.css';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CheckoutPage />
  </StrictMode>,
);
