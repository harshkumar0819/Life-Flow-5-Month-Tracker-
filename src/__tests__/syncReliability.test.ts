import { describe, expect, it } from 'vitest';
import useJournalSrc from '../hooks/useJournal.ts?raw';
import { createEmptyDayEntry, createInitialState, normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Production Reliability — Auth Deferral & Cross-Device Deletions/Unchecking', () => {
  it('never executes syncNow or async Supabase DB calls directly inside onAuthStateChange', () => {
    const match = useJournalSrc.match(/onAuthStateChange\([\s\S]*?\}\);/);
    expect(match, 'Could not locate onAuthStateChange callback in useJournal.ts').toBeTruthy();

    const callbackBody = match![0];
    expect(callbackBody).not.toContain('syncNow(');
    expect(callbackBody).not.toContain('pullRemoteState');
    expect(callbackBody).not.toContain('pushRemoteState');
    expect(callbackBody).not.toContain('supabase.from');
    expect(useJournalSrc).toContain('lastAuthSyncedUserIdRef');
    expect(useJournalSrc).toContain('window.setTimeout(() => {');
  });

  it('syncs task UNCHECKING across devices while preserving unrelated completions', () => {
    const t1 = '2027-01-04T09:00:00.000Z';
    const t2 = '2027-01-04T10:00:00.000Z';

    const deviceA = createInitialState();
    deviceA.updatedAt = t1;
    deviceA.completedTasks = { '2027-01-04:python': true, '2027-01-04:dsa': true };
    deviceA.dayEntries['2027-01-04'] = {
      ...createEmptyDayEntry(),
      taskConfirmations: { '2027-01-04:python': 'completed', '2027-01-04:dsa': 'completed' },
      updatedAt: t1,
    };
    deviceA.syncMeta = {
      taskToggles: {
        '2027-01-04:python': t1,
        '2027-01-04:dsa': t1,
      },
    };

    const deviceB = createInitialState();
    deviceB.updatedAt = t2;
    deviceB.completedTasks = { '2027-01-04:dsa': true }; // python unchecked!
    deviceB.dayEntries['2027-01-04'] = {
      ...createEmptyDayEntry(),
      taskConfirmations: { '2027-01-04:python': 'not-completed', '2027-01-04:dsa': 'completed' },
      updatedAt: t2,
    };
    deviceB.syncMeta = {
      taskToggles: {
        '2027-01-04:python': t2, // newer uncheck!
        '2027-01-04:dsa': t1,
      },
    };

    const { merged } = mergeJournalStates(deviceA, deviceB);
    expect(merged.completedTasks['2027-01-04:python']).toBeUndefined();
    expect(merged.completedTasks['2027-01-04:dsa']).toBe(true);
    expect(merged.dayEntries['2027-01-04'].taskConfirmations?.['2027-01-04:python']).toBe('not-completed');
    expect(merged.dayEntries['2027-01-04'].taskConfirmations?.['2027-01-04:dsa']).toBe('completed');
  });

  it('keeps deleted DSA problems deleted across devices and respects newer updates', () => {
    const t1 = '2027-01-05T08:00:00.000Z';
    const t2 = '2027-01-05T09:00:00.000Z';
    const t3 = '2027-01-05T10:00:00.000Z';

    const local = createInitialState();
    local.updatedAt = t1;
    local.dsaProblems = [
      { id: 'dsa-1', title: 'Two Sum', topic: 'Hash Map', difficulty: 'Easy', status: 'Solved', date: '2027-01-05', mistakes: '', revisions: 0 },
      { id: 'dsa-2', title: 'Valid Anagram', topic: 'Hash Map', difficulty: 'Easy', status: 'Attempted', date: '2027-01-05', mistakes: '', revisions: 0 },
    ];
    local.syncMeta = {
      itemUpdatedAt: {
        'dsaProblems:dsa-1': t1,
        'dsaProblems:dsa-2': t3, // edited later!
      },
    };

    const remote = createInitialState();
    remote.updatedAt = t2;
    remote.dsaProblems = [];
    remote.syncMeta = {
      tombstones: {
        dsaProblems: {
          'dsa-1': t2, // deleted AFTER t1 → must stay deleted
          'dsa-2': t2, // deleted BEFORE t3 edit → newer edit wins
        },
      },
    };

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.dsaProblems.map((p) => p.id)).toEqual(['dsa-2']);
  });

  it('syncs deletion of English vocab, phrases, custom tasks, and custom Blender milestones', () => {
    const t1 = '2027-01-06T08:00:00.000Z';
    const t2 = '2027-01-06T09:00:00.000Z';

    const local = createInitialState();
    local.updatedAt = t1;
    local.englishVocab = [
      { id: 'v-1', date: '2027-01-06', word: 'concise', meaning: 'short and clear', example: 'Keep it concise.' },
      { id: 'v-2', date: '2027-01-06', word: 'iterate', meaning: 'repeat to improve', example: 'We iterate daily.' },
    ];
    local.englishPhrases = [
      { id: 'ph-1', date: '2027-01-06', phrase: 'Tradeoff', context: 'System design' },
    ];
    local.blenderCustomMilestones = [
      { id: 'bl-1', phase: 'Custom', title: 'Donut Render', description: 'Optional drill', targetWeek: 2 },
    ];
    local.dayEntries['2027-01-06'] = {
      ...createEmptyDayEntry(),
      customTasks: [
        { id: 'ct-1', date: '2027-01-06', subject: 'python', title: 'Extra drill', plannedMinutes: 15, isCustom: true },
        { id: 'ct-2', date: '2027-01-06', subject: 'python', title: 'Keep me', plannedMinutes: 10, isCustom: true },
      ],
      updatedAt: t1,
    };

    const remote = createInitialState();
    remote.updatedAt = t2;
    remote.syncMeta = {
      tombstones: {
        englishVocab: { 'v-1': t2 },
        englishPhrases: { 'ph-1': t2 },
        blenderCustomMilestones: { 'bl-1': t2 },
        customTasks: { 'ct-1': t2 },
      },
    };

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.englishVocab.map((v) => v.id)).toEqual(['v-2']);
    expect(merged.englishPhrases).toEqual([]);
    expect(merged.blenderCustomMilestones).toEqual([]);
    expect(merged.dayEntries['2027-01-06'].customTasks?.map((t) => t.id)).toEqual(['ct-2']);
  });

  it('syncs project checklist unchecks, README flag uncheck, bug deletions, and career/blender unchecks', () => {
    const t1 = '2027-01-07T08:00:00.000Z';
    const t2 = '2027-01-07T09:00:00.000Z';

    const local = createInitialState();
    local.updatedAt = t1;
    const lp = local.projects['cli-expense-tracker'];
    lp.deliverables[0].completed = true;
    lp.readmeDone = true;
    lp.bugs = [
      { id: 'bug-1', title: 'Negative amount bug', status: 'fixed' },
      { id: 'bug-2', title: 'Keep bug', status: 'open' },
    ];
    local.careerChecklist = { 'py-oop': true };
    local.blenderMilestones['bl-01'] = { completed: true, notes: 'done' };
    local.syncMeta = {
      boolToggles: {
        [`proj:cli-expense-tracker:del:${lp.deliverables[0].id}`]: t1,
        'proj:cli-expense-tracker:flag:readmeDone': t1,
        'career:py-oop': t1,
        'blender:bl-01': t1,
      },
    };

    const remote = createInitialState();
    remote.updatedAt = t2;
    const rp = remote.projects['cli-expense-tracker'];
    rp.deliverables[0].completed = false; // unchecked at t2
    rp.readmeDone = false; // unchecked at t2
    rp.bugs = [{ id: 'bug-2', title: 'Keep bug', status: 'open' }];
    remote.careerChecklist = {};
    remote.blenderMilestones['bl-01'] = { completed: false, notes: '' };
    remote.syncMeta = {
      boolToggles: {
        [`proj:cli-expense-tracker:del:${rp.deliverables[0].id}`]: t2,
        'proj:cli-expense-tracker:flag:readmeDone': t2,
        'career:py-oop': t2,
        'blender:bl-01': t2,
      },
      tombstones: {
        projectBugs: { 'bug-1': t2 },
      },
    };

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.projects['cli-expense-tracker'].deliverables[0].completed).toBe(false);
    expect(merged.projects['cli-expense-tracker'].readmeDone).toBe(false);
    expect(merged.projects['cli-expense-tracker'].bugs.map((b) => b.id)).toEqual(['bug-2']);
    expect(merged.careerChecklist?.['py-oop']).toBeUndefined();
    expect(merged.blenderMilestones['bl-01'].completed).toBe(false);
  });

  it('migrates legacy saved states without syncMeta using safe union (zero data loss)', () => {
    const legacyA = createInitialState();
    legacyA.completedTasks = { '2027-01-04:python': true };
    legacyA.syncMeta = undefined;

    const legacyB = createInitialState();
    legacyB.completedTasks = { '2027-01-04:dsa': true };
    legacyB.syncMeta = undefined;

    const { merged } = mergeJournalStates(legacyA, legacyB);
    expect(merged.completedTasks['2027-01-04:python']).toBe(true);
    expect(merged.completedTasks['2027-01-04:dsa']).toBe(true);

    const hydrated = normalizeJournalState({
      completedTasks: { '2027-01-04:python': true },
      syncMeta: { taskToggles: { '2027-01-04:python': '2027-01-04T10:00:00.000Z' } },
    });
    expect(hydrated.syncMeta?.taskToggles?.['2027-01-04:python']).toBe('2027-01-04T10:00:00.000Z');
  });

  it('never lets an older uncheck timestamp wipe a newer or legacy checked task, and self-heals taskToggles', () => {
    const tOlder = '2026-12-30T04:00:00.000Z';
    const tNewer = '2026-12-30T05:00:00.000Z';

    // Exact reproduced Laptop (checked, no toggle ts, newer updatedAt) vs Mobile (unchecked, older toggle ts)
    const laptop = createInitialState();
    laptop.updatedAt = tNewer;
    laptop.completedTasks = { '2027-01-04:python': true };
    laptop.syncMeta = undefined;

    const mobile = createInitialState();
    mobile.updatedAt = tOlder;
    mobile.completedTasks = {};
    mobile.syncMeta = { taskToggles: { '2027-01-04:python': tOlder } };

    // Both merge directions must preserve the completed task and heal its timestamp
    const res1 = mergeJournalStates(laptop, mobile);
    expect(res1.merged.completedTasks['2027-01-04:python']).toBe(true);
    expect(res1.merged.syncMeta?.taskToggles?.['2027-01-04:python']).toBe(tNewer);
    expect(res1.localNeedsPush).toBe(true);

    const res2 = mergeJournalStates(mobile, laptop);
    expect(res2.merged.completedTasks['2027-01-04:python']).toBe(true);
    expect(res2.merged.syncMeta?.taskToggles?.['2027-01-04:python']).toBe(tNewer);
    expect(res2.remoteHadNewData).toBe(true);

    // An intentionally NEWER uncheck (tNewest > laptop.updatedAt) MUST still uncheck
    const tNewest = '2026-12-30T06:00:00.000Z';
    const mobileNewerUncheck = createInitialState();
    mobileNewerUncheck.updatedAt = tNewest;
    mobileNewerUncheck.completedTasks = {};
    mobileNewerUncheck.syncMeta = { taskToggles: { '2027-01-04:python': tNewest } };

    const res3 = mergeJournalStates(laptop, mobileNewerUncheck);
    expect(res3.merged.completedTasks['2027-01-04:python']).toBeUndefined();

    // Exact same-millisecond tie preserves completed status (never drops progress)
    const tieA = createInitialState();
    tieA.updatedAt = tNewer;
    tieA.completedTasks = { '2027-01-04:dsa': true };
    tieA.syncMeta = { taskToggles: { '2027-01-04:dsa': tNewer } };

    const tieB = createInitialState();
    tieB.updatedAt = tNewer;
    tieB.completedTasks = {};
    tieB.syncMeta = { taskToggles: { '2027-01-04:dsa': tNewer } };

    expect(mergeJournalStates(tieB, tieA).merged.completedTasks['2027-01-04:dsa']).toBe(true);
  });
});
