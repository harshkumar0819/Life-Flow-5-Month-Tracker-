import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getStarterCodeExample } from '../data/curriculum/richContent';
import { DAY_STARTER_EXAMPLES } from '../data/curriculum/starterExamples';

describe('Priority 4 — Zero Generic Starter-Code Fallbacks (All 132 Days)', () => {
  const plans = getAllDayPlans();

  it('replaces all 53 previously-generic days with unique, rich examples', () => {
    const keys = Object.keys(DAY_STARTER_EXAMPLES).map(Number);
    expect(keys).toHaveLength(53);

    const seen = new Set<string>();
    for (const dayNum of keys) {
      const snippet = DAY_STARTER_EXAMPLES[dayNum];
      expect(snippet.length).toBeGreaterThan(100);
      expect(seen.has(snippet)).toBe(false);
      seen.add(snippet);
      expect(snippet).not.toContain('focus:');
    }
  });

  it('returns zero generic "Day X focus:" fallbacks across all 132 days', () => {
    expect(plans).toHaveLength(132);
    for (const plan of plans) {
      const example = getStarterCodeExample(
        plan.dayNumber,
        plan.theme,
        `day${String(plan.dayNumber).padStart(2, '0')}.py`
      );
      expect(example.length).toBeGreaterThan(50);
      expect(example).not.toMatch(/print\(f"Day \d+ focus:", topic\)/);
      expect(example).not.toContain('Practice starter for Day');
    }
  });

  it('matches topic-specific types on key days (Python, SQL, FastAPI, Alembic, Linux, Docker, CI)', () => {
    expect(getStarterCodeExample(8, plans[7].theme, 'day08.py')).toContain('expenses.append');
    expect(getStarterCodeExample(17, plans[16].theme, 'day17.py')).toContain('binary_search');
    expect(getStarterCodeExample(24, plans[23].theme, 'day24.py')).toContain('argparse');
    expect(getStarterCodeExample(66, plans[65].theme, 'day66.py')).toContain('DeclarativeBase');
    expect(getStarterCodeExample(68, plans[67].theme, 'day68.py')).toContain('alembic upgrade head');
    expect(getStarterCodeExample(76, plans[75].theme, 'day76.py')).toContain('403_FORBIDDEN');
    expect(getStarterCodeExample(102, plans[101].theme, 'day102.sh')).toContain('grep');
    expect(getStarterCodeExample(110, plans[109].theme, 'ci.yml')).toContain('actions/checkout@v4');
    expect(getStarterCodeExample(113, plans[112].theme, 'backup.sh')).toContain('pg_dump');
  });
});
