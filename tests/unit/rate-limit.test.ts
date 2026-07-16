import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRateLimiter } from '@/lib/rate-limit';

afterEach(() => vi.useRealTimers());

describe('createRateLimiter', () => {
  it('allows up to the limit, then blocks', () => {
    const rl = createRateLimiter(3, 60_000);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(false);
    expect(rl.check('b')).toBe(true); // separate key unaffected
  });
  it('resets after the window passes', () => {
    vi.useFakeTimers();
    const rl = createRateLimiter(1, 60_000);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(false);
    vi.advanceTimersByTime(61_000);
    expect(rl.check('a')).toBe(true);
  });
});
