import { expect as baseExpect } from '@playwright/test';

export type SortDirection = 'asc' | 'desc';

/**
 * Custom matchers for this suite.
 *
 *   expect(names).toBeSorted('asc')
 *   expect(prices).toBeSorted('desc')
 *
 * Strings are compared alphabetically, numbers numerically.
 */
export const expect = baseExpect.extend({
  toBeSorted(received: Array<string | number>, direction: SortDirection = 'asc') {
    const compare = (a: string | number, b: string | number): number =>
      typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a).localeCompare(String(b));

    const expected = [...received].sort((a, b) =>
      direction === 'asc' ? compare(a, b) : compare(b, a),
    );
    const pass = JSON.stringify(received) === JSON.stringify(expected);

    return {
      pass,
      name: 'toBeSorted',
      expected,
      actual: received,
      message: () =>
        `Expected the list ${this.isNot ? 'not ' : ''}to be sorted ${direction}\n\n` +
        `Expected: ${this.utils.printExpected(expected)}\n` +
        `Received: ${this.utils.printReceived(received)}`,
    };
  },
});
