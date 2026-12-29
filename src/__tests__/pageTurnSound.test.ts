import { describe, expect, it } from 'vitest';
import { playPageTurnSound } from '../lib/pageTurnSound';
import { normalizeJournalState } from '../lib/storage';

describe('Physical Diary Page-Turn Sound & Preferences', () => {
  it('stays completely silent when sound is OFF (default)', () => {
    expect(playPageTurnSound('next', false)).toBe(false);
    expect(playPageTurnSound('prev', false)).toBe(false);
  });

  it('fails safely without throwing when Web Audio API is unavailable', () => {
    expect(() => playPageTurnSound('next', true)).not.toThrow();
    expect(playPageTurnSound('next', true)).toBe(false);
  });

  it('preserves optional pageTurnSound preference safely across state normalization', () => {
    const empty = normalizeJournalState(null);
    expect(empty.preferences.pageTurnSound).toBeUndefined();

    const enabled = normalizeJournalState({
      preferences: { ownerName: 'Student', dailyLimitMinutes: 310, pageTurnSound: true },
    });
    expect(enabled.preferences.pageTurnSound).toBe(true);

    const disabled = normalizeJournalState({
      preferences: { ownerName: 'Student', dailyLimitMinutes: 310, pageTurnSound: false },
    });
    expect(disabled.preferences.pageTurnSound).toBe(false);

    const invalid = normalizeJournalState({
      preferences: { ownerName: 'Student', dailyLimitMinutes: 310, pageTurnSound: 'yes' },
    });
    expect(invalid.preferences.pageTurnSound).toBeUndefined();
  });
});
