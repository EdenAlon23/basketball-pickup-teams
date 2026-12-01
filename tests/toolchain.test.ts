import { describe, expect, it } from 'vitest';
import fc from 'fast-check';

// Proves fast-check is installed and wired into Vitest before stage 5 relies on it for spec v1 criteria 2-5.
describe('toolchain', () => {
  it('runs a fast-check property inside Vitest', () => {
    let runs = 0;
    fc.assert(
      fc.property(fc.array(fc.integer()), (xs) => {
        runs += 1;
        return [...xs].reverse().reverse().join(',') === xs.join(',');
      }),
      { numRuns: 50 },
    );
    expect(runs).toBe(50);
  });
});
