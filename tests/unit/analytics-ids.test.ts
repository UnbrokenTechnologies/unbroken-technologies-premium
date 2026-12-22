import { expect, it } from 'vitest';
import { analyticsIds } from '@/lib/analytics/ids';

it('omits blank and malformed analytics identifiers', () => {
  for (const id of [undefined, null, ' ', '\n', 'null', 'undefined', "bad'input", '<script>']) {
    expect(Object.values(analyticsIds({ gaId: id, gtmId: id, clarityId: id })).every(x => !x)).toBe(true);
  }
});

it('trims configured IDs independently and preserves valid providers', () => {
  expect(analyticsIds({ gaId: ' G-ABCD123456 ', gtmId: 'GTM-ABC1234\n', clarityId: ' abcdef1234 ' }))
    .toEqual({ gaId: 'G-ABCD123456', gtmId: 'GTM-ABC1234', clarityId: 'abcdef1234' });
  expect(analyticsIds({ gaId: 'GTM-ABC1234', gtmId: 'G-ABCD123456', clarityId: 'abc12345' }))
    .toEqual({ gaId: undefined, gtmId: undefined, clarityId: 'abc12345' });
});
