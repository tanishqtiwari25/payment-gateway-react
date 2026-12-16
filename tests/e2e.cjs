const { chromium } = require('playwright');
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');
const assert = require('node:assert/strict');
const root = process.cwd();
const server = spawn(
  process.execPath,
  [path.join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', '5180'],
  { cwd: root, stdio: 'pipe' },
);
server.stderr.on('data', (d) => console.log(String(d)));
(async () => {
  let browser;
  try {
    for (let i = 0; i < 40; i++) {
      try {
        const r = await fetch('http://127.0.0.1:5180');
        if (r.ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 250));
    }
    fs.mkdirSync('test-results', { recursive: true });
    browser = await chromium.launchPersistentContext(
      fs.mkdtempSync(path.resolve('test-results/profile-')),
      {
        channel: process.env.PW_CHANNEL || 'chrome',
        headless: true,
        viewport: { width: 1280, height: 1100 },
      },
    );
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:5180');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole('heading', { name: 'A simpler way to pay.' }).waitFor();
    await page.screenshot({ path: 'test-results/desktop.png', fullPage: true });
    assert.equal(await page.getByRole('button', { name: 'Pay securely' }).isDisabled(), true);
    await page.getByLabel('Cardholder name', { exact: true }).fill('A');
    await page.getByLabel('Card number', { exact: true }).focus();
    assert.equal(await page.locator('#name').getAttribute('aria-invalid'), 'true');
    await page.getByRole('button', { name: 'Use demo card' }).click();
    assert.equal(await page.locator('#number').inputValue(), '4242 4242 4242 4242');
    await page.evaluate(() => {
      Math.random = () => 0.7;
    });
    await page.getByRole('button', { name: /Pay ₹/ }).click();
    await page.getByRole('heading', { name: 'Processing your payment' }).waitFor();
    await page.getByRole('heading', { name: 'Payment unsuccessful' }).waitFor();
    assert.equal(await page.locator(':focus').innerText(), 'Payment unsuccessful');
    const firstId = await page.locator('.receipt code').innerText();
    await page.getByRole('button', { name: 'Retry payment' }).click();
    await page.getByText('Attempt 2 of 3', { exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Payment unsuccessful' }).waitFor();
    assert.equal(await page.locator('.receipt code').innerText(), firstId);
    await page.getByRole('button', { name: 'Retry payment' }).click();
    await page.getByText('Attempt 3 of 3', { exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Payment unsuccessful' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Retry payment' }).count(), 0);
    assert.equal(await page.locator('tbody tr').count(), 1);
    let stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('folio-pay-history-v1')),
    );
    assert.equal(stored[0].attempts, 3);
    assert.equal(stored[0].id, firstId);
    assert.equal('cvv' in stored[0], false);
    assert.equal('number' in stored[0], false);
    await page.getByRole('button', { name: 'Make a new payment' }).click();
    await page.getByRole('button', { name: 'Use demo card' }).click();
    await page.evaluate(() => {
      Math.random = () => 0.9;
    });
    const start = Date.now();
    await page.getByRole('button', { name: /Pay ₹/ }).click();
    await page
      .getByRole('heading', { name: 'The gateway took too long' })
      .waitFor({ timeout: 10000 });
    assert.ok(Date.now() - start >= 5900);
    await page.evaluate(() => {
      Math.random = () => 0.1;
    });
    await page.getByRole('button', { name: 'Retry payment' }).click();
    await page.getByRole('heading', { name: 'Payment successful' }).waitFor();
    assert.equal(await page.locator('tbody tr').count(), 2);
    await page.screenshot({ path: 'test-results/success.png', fullPage: true });
    await page.reload();
    assert.equal(await page.locator('tbody tr').count(), 2);
    await page.locator('.transaction-link').first().click();
    assert.equal(await page.locator('dialog').evaluate((d) => d.open), true);
    assert.equal(
      await page.locator(':focus').getAttribute('aria-label'),
      'Close transaction details',
    );
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog').evaluate((d) => d.open), false);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ path: 'test-results/mobile.png', fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= 375), true);
    await page.getByRole('button', { name: 'Use demo card' }).click();
    await page.locator('#number').fill('378282246310005');
    await page.locator('#cvv').fill('123');
    await page.locator('#name').focus();
    assert.equal(await page.getByRole('button', { name: 'Pay securely' }).isDisabled(), true);
    await page.locator('#cvv').fill('1234');
    assert.equal(await page.getByRole('button', { name: /Pay ₹/ }).isEnabled(), true);
    await page.locator('#currency').selectOption('USD');
    assert.equal(await page.getByRole('button', { name: /Pay \$/ }).isEnabled(), true);
    await page.evaluate(() => {
      Math.random = () => 0.9;
    });
    await page.getByRole('button', { name: /Pay \$/ }).click();
    await page.getByRole('heading', { name: 'Processing your payment' }).waitFor();
    await page.reload();
    await page.getByRole('heading', { name: 'A simpler way to pay.' }).waitFor();
    assert.ok((await page.locator('tbody tr').first().innerText()).includes('Timed out'));
    await page.getByRole('button', { name: 'Use demo card' }).click();
    await page.evaluate(() => {
      Math.random = () => {
        throw new Error('Internal network diagnostic');
      };
    });
    await page.getByRole('button', { name: /Pay ₹/ }).click();
    await page.getByRole('heading', { name: 'Payment unsuccessful' }).waitFor();
    assert.equal(
      await page
        .getByText('A connection error interrupted your payment. Please try again.', {
          exact: true,
        })
        .isVisible(),
      true,
    );
    assert.equal(await page.getByText('Internal network diagnostic', { exact: true }).count(), 0);
    await page.getByRole('button', { name: 'Make a new payment' }).click();
    await page.getByRole('button', { name: 'Use demo card' }).click();
    await page.evaluate(() => {
      Math.random = () => 0.1;
    });
    await page.locator('form').evaluate((form) => {
      form.requestSubmit();
      form.requestSubmit();
    });
    await page.getByRole('heading', { name: 'Payment successful' }).waitFor();
    stored = await page.evaluate(() => JSON.parse(localStorage.getItem('folio-pay-history-v1')));
    assert.equal(stored.length, 5);
    assert.equal(stored[0].attempts, 1);
    assert.deepEqual(errors, []);
    console.log(
      'PASS: desktop/mobile, form validation, card formatting, Amex CVV, USD, 3-attempt limit, idempotency, timeout, success, persistence, interrupted requests, dialog, focus, no card secrets saved, no runtime errors.',
    );
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
