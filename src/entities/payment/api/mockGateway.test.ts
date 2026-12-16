import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockGateway } from './mockGateway';
const payload = {
  transactionId: 'test-id',
  name: 'Test User',
  number: '4242424242424242',
  expiry: '12/30',
  cvv: '123',
  amount: '10',
  currency: 'USD' as const,
};
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe('gateway outcomes and cancellation', () => {
  it('resolves success after two seconds', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const p = mockGateway(payload, new AbortController().signal);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await p).toEqual({ status: 'success' });
  });
  it('returns a readable API failure', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.7);
    const p = mockGateway(payload, new AbortController().signal);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await p).toMatchObject({ status: 'failed', reason: expect.any(String) });
  });
  it('cancels slow responses at the frontend deadline', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const controller = new AbortController();
    const p = mockGateway(payload, controller.signal);
    const assertion = expect(p).rejects.toMatchObject({ name: 'AbortError' });
    await vi.advanceTimersByTimeAsync(6000);
    controller.abort();
    await assertion;
    expect(vi.getTimerCount()).toBe(0);
  });
  it('simulates a late response at eight seconds', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    let finished = false;
    const p = mockGateway(payload, new AbortController().signal).then((v) => {
      finished = true;
      return v;
    });
    await vi.advanceTimersByTimeAsync(7999);
    expect(finished).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect((await p).status).toBe('success');
  });
  it('rejects an already cancelled request', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(mockGateway(payload, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
