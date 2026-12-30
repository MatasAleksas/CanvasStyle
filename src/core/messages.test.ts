import { describe, expect, it } from 'vitest';
import { isSitesChangedMessage } from './messages';

describe('isSitesChangedMessage', () => {
  it('accepts a sites-changed message', () => {
    expect(isSitesChangedMessage({ type: 'sites-changed', enabledOrigins: [] })).toBe(true);
  });

  it.each([undefined, null, 'sites-changed', {}, { type: 'other' }, { type: 'sites-changed' }])(
    'rejects %j',
    (message) => {
      expect(isSitesChangedMessage(message)).toBe(false);
    },
  );
});
