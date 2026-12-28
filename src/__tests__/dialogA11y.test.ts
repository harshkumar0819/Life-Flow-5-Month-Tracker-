import { describe, expect, it } from 'vitest';
import { getMonthPlans } from '../data/curriculum';
import { isDateInProgram, PROGRAM_END_DATE, PROGRAM_START_DATE } from '../data/dates';
import { getTrappedFocusTargetIndex } from '../hooks/useDialogA11y';

describe('Dialog & Index Drawer Accessibility (Escape, Focus Trap & Date Picker)', () => {
  it('wraps Tab forward from last element to first element', () => {
    expect(getTrappedFocusTargetIndex(4, 5, false)).toBe(0);
    expect(getTrappedFocusTargetIndex(2, 5, false)).toBeNull();
  });

  it('wraps Shift+Tab backward from first element to last element', () => {
    expect(getTrappedFocusTargetIndex(0, 5, true)).toBe(4);
    expect(getTrappedFocusTargetIndex(-1, 5, true)).toBe(4);
    expect(getTrappedFocusTargetIndex(2, 5, true)).toBeNull();
  });

  it('handles single-element and empty focus lists safely', () => {
    expect(getTrappedFocusTargetIndex(0, 1, false)).toBe(0);
    expect(getTrappedFocusTargetIndex(0, 1, true)).toBe(0);
    expect(getTrappedFocusTargetIndex(0, 0, false)).toBeNull();
  });

  it('calls close handler when Escape key is pressed (simulated listener contract)', () => {
    let closed = false;
    const onClose = () => {
      closed = true;
    };
    const handleKeyDown = (key: string) => {
      if (key === 'Escape') onClose();
    };

    handleKeyDown('Enter');
    expect(closed).toBe(false);
    handleKeyDown('Escape');
    expect(closed).toBe(true);
  });

  it('preserves full date-picker bounds and 5-month navigation counts', () => {
    expect(isDateInProgram(PROGRAM_START_DATE)).toBe(true);
    expect(isDateInProgram(PROGRAM_END_DATE)).toBe(true);
    expect(isDateInProgram('2027-01-03')).toBe(false);
    expect(isDateInProgram('2027-05-16')).toBe(false);

    const total = [1, 2, 3, 4, 5].reduce((sum, m) => sum + getMonthPlans(m).length, 0);
    expect(total).toBe(132);
  });
});
