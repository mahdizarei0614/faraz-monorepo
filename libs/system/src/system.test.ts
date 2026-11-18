import { expect, it } from 'vitest';
import { checkSystemHealth } from './index';

it('takes a health snapshot using the supplied clock', () => {
  const now = new Date('2026-11-18T00:00:00Z');
  expect(checkSystemHealth(() => now)).toEqual({
    status: 'ok',
    checkedAt: now,
  });
});
