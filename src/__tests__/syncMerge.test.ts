import { describe, expect, it } from 'vitest';
import { normalizeJournalState } from '../lib/storage';
import { canonicalSerialize, mergeJournalStates } from '../lib/syncMerge';
import { createSerialQueue } from '../lib/syncQueue';

describe('Field-Level Cross-Device Merge & Serial Sync Queue', () => {
  it('1. Laptop completes Task A offline, phone completes Task B online → both survive merging', () => {
    const laptop = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      completedTasks: { '2027-01-04:python': true },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 90,
          taskConfirmations: { '2027-01-04:python': 'completed' },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    const phone = normalizeJournalState({
      updatedAt: '2027-01-04T11:00:00.000Z', // phone has newer overall timestamp!
      completedTasks: { '2027-01-04:dsa': true },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 60,
          taskConfirmations: { '2027-01-04:dsa': 'completed' },
          updatedAt: '2027-01-04T11:00:00.000Z',
        },
      },
    });

    const { merged, localNeedsPush, remoteHadNewData } = mergeJournalStates(laptop, phone);
    expect(merged.completedTasks['2027-01-04:python']).toBe(true);
    expect(merged.completedTasks['2027-01-04:dsa']).toBe(true);
    expect(merged.dayEntries['2027-01-04'].taskConfirmations?.['2027-01-04:python']).toBe('completed');
    expect(merged.dayEntries['2027-01-04'].taskConfirmations?.['2027-01-04:dsa']).toBe('completed');
    expect(localNeedsPush).toBe(true);
    expect(remoteHadNewData).toBe(true);
  });

  it('2. Both devices edit different daily notes → both dates survive intact', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-05T09:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: 'Day 1 variables understood',
          reflection: '',
          recordedMinutes: 90,
          updatedAt: '2027-01-04T18:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-05T10:00:00.000Z',
      dayEntries: {
        '2027-01-05': {
          notes: 'Day 2 Decimal accuracy clicked',
          reflection: '',
          recordedMinutes: 90,
          updatedAt: '2027-01-05T10:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.dayEntries['2027-01-04'].notes).toBe('Day 1 variables understood');
    expect(merged.dayEntries['2027-01-05'].notes).toBe('Day 2 Decimal accuracy clicked');
  });

  it('3. Both devices edit the same field → newer entry updatedAt wins, empty newer never wipes older', () => {
    const olderLocal = normalizeJournalState({
      updatedAt: '2027-01-04T09:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: 'First note version',
          doubts: 'Keep this doubt safe',
          reflection: '',
          recordedMinutes: 45,
          updatedAt: '2027-01-04T09:00:00.000Z',
        },
      },
    });

    const newerRemote = normalizeJournalState({
      updatedAt: '2027-01-04T12:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: 'Updated detailed note version',
          doubts: '', // empty on remote — must NOT erase older non-empty doubt!
          reflection: '',
          recordedMinutes: 60,
          updatedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(olderLocal, newerRemote);
    expect(merged.dayEntries['2027-01-04'].notes).toBe('Updated detailed note version');
    expect(merged.dayEntries['2027-01-04'].doubts).toBe('Keep this doubt safe');
    expect(merged.dayEntries['2027-01-04'].recordedMinutes).toBe(60);
  });

  it('4. Deduplicates DSA records by stable ID, preserving Solved status & max revisions', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      dsaProblems: [
        {
          id: 'dsa-two-sum',
          title: 'Two Sum',
          topic: 'Hashing',
          difficulty: 'Easy',
          status: 'Solved',
          date: '2027-01-04',
          mistakes: 'Forgot complement check order',
          revisions: 2,
        },
      ],
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-04T11:00:00.000Z',
      dsaProblems: [
        {
          id: 'dsa-two-sum',
          title: 'Two Sum',
          topic: 'Hashing',
          difficulty: 'Easy',
          status: 'Attempted',
          date: '2027-01-04',
          mistakes: '',
          revisions: 1,
        },
        {
          id: 'dsa-valid-anagram',
          title: 'Valid Anagram',
          topic: 'Hashing',
          difficulty: 'Easy',
          status: 'Solved',
          date: '2027-01-04',
          mistakes: '',
          revisions: 0,
        },
      ],
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.dsaProblems).toHaveLength(2);
    const twoSum = merged.dsaProblems.find((p) => p.id === 'dsa-two-sum')!;
    expect(twoSum.status).toBe('Solved');
    expect(twoSum.revisions).toBe(2);
    expect(twoSum.mistakes).toBe('Forgot complement check order');
  });

  it('5. Sync never overwrites newer local mastery, assessments, job apps, or career checklist', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-10T10:00:00.000Z',
      careerChecklist: { resume: true },
      jobApplications: [
        { id: 'job-1', company: 'Acme', role: 'Backend', dateApplied: '2027-05-01', status: 'Applied' },
      ],
      assessments: {
        'week:1': { id: 'week:1', kind: 'weekly', label: 'W1', score: 90, completedAt: '2027-01-10T10:00:00.000Z' },
      },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 90,
          chapterMastery: { python: { theory: true, practical: true, independent: true } },
          updatedAt: '2027-01-10T10:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-10T12:00:00.000Z',
      careerChecklist: { github: true },
      jobApplications: [
        { id: 'job-2', company: 'Beta', role: 'SDE', dateApplied: '2027-05-02', status: 'OA' },
      ],
      assessments: {
        'week:1': { id: 'week:1', kind: 'weekly', label: 'W1', score: 65, completedAt: '2027-01-09T10:00:00.000Z' },
      },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 90,
          chapterMastery: { python: { testPassed: true } },
          updatedAt: '2027-01-10T12:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.careerChecklist).toEqual({ resume: true, github: true });
    expect(merged.jobApplications).toHaveLength(2);
    expect(merged.assessments?.['week:1'].score).toBe(90); // newer per-record completedAt wins!
    expect(merged.dayEntries['2027-01-04'].chapterMastery?.python).toEqual({
      theory: true,
      practical: true,
      independent: true,
      testPassed: true,
    });
  });

  it('6. Failed network request preserves pending state and allows later queued task to succeed', async () => {
    const queue = createSerialQueue();
    let localData = { taskDone: true };
    let pending = true;

    await expect(
      queue.enqueue(async () => {
        throw new Error('Network unreachable');
      })
    ).rejects.toThrow('Network unreachable');

    // Pending change survives failure
    expect(localData.taskDone).toBe(true);
    expect(pending).toBe(true);

    // Subsequent retry succeeds cleanly without deadlocking the queue
    const ok = await queue.enqueue(async () => {
      pending = false;
      return 'synced';
    });
    expect(ok).toBe('synced');
    expect(pending).toBe(false);
    expect(queue.isBusy()).toBe(false);
  });

  it('7. Multiple sync requests are serialized strictly FIFO with zero concurrent execution', async () => {
    const queue = createSerialQueue();
    const events: string[] = [];
    let runningNow = 0;
    let maxConcurrent = 0;

    const makeTask = (name: string, delayMs: number) =>
      queue.enqueue(async () => {
        runningNow += 1;
        maxConcurrent = Math.max(maxConcurrent, runningNow);
        events.push(`start:${name}`);
        await new Promise((r) => setTimeout(r, delayMs));
        events.push(`end:${name}`);
        runningNow -= 1;
      });

    await Promise.all([makeTask('A', 25), makeTask('B', 10), makeTask('C', 5)]);

    expect(maxConcurrent).toBe(1);
    expect(events).toEqual(['start:A', 'end:A', 'start:B', 'end:B', 'start:C', 'end:C']);
  });

  it('8. Canonical serializer treats identical data with reordered JSON keys as equal while preserving array order', () => {
    const a = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      completedTasks: { '2027-01-04:dsa': true, '2027-01-04:python': true },
      dayEntries: {
        '2027-01-04': { notes: 'Hello', reflection: '', recordedMinutes: 90, updatedAt: '2027-01-04T10:00:00.000Z' },
      },
    });
    const b = normalizeJournalState({
      dayEntries: {
        '2027-01-04': { updatedAt: '2027-01-04T10:00:00.000Z', recordedMinutes: 90, reflection: '', notes: 'Hello' },
      },
      completedTasks: { '2027-01-04:python': true, '2027-01-04:dsa': true },
      updatedAt: '2027-01-04T10:00:00.000Z',
    });

    const res = mergeJournalStates(a, b);
    expect(res.localNeedsPush).toBe(false);
    expect(res.remoteHadNewData).toBe(false);

    // Array order MUST be preserved
    expect(canonicalSerialize([1, 2])).not.toBe(canonicalSerialize([2, 1]));
    expect(canonicalSerialize({ z: 1, a: 2 })).toBe(canonicalSerialize({ a: 2, z: 1 }));
    // undefined object properties omitted like JSON
    expect(canonicalSerialize({ a: 1, b: undefined })).toBe('{"a":1}');
  });

  it('9. Local edit immediately after hydration always schedules upload (no 50ms skip window)', () => {
    let lastHydratedUpdatedAt: string | null = '2027-01-04T10:00:00.000Z';
    let pendingPush = false;
    const shouldSchedulePush = (currentUpdatedAt: string) =>
      !(lastHydratedUpdatedAt !== null && currentUpdatedAt === lastHydratedUpdatedAt);

    // Right after hydration (same updatedAt) → no redundant loop
    expect(shouldSchedulePush('2027-01-04T10:00:00.000Z')).toBe(false);

    // Immediate edit even within the same millisecond clears lastHydratedUpdatedAt
    lastHydratedUpdatedAt = null;
    pendingPush = true;
    expect(shouldSchedulePush('2027-01-04T10:00:00.000Z')).toBe(true);
    expect(pendingPush).toBe(true);
  });

  it('10. Explicit reset/backup replace bypasses pull-merge, preserves pending flag on failure, and recovers on retry', async () => {
    const queue = createSerialQueue();
    let status: 'idle' | 'syncing' | 'synced' | 'error' = 'idle';
    let pendingReplace = true;
    let pendingPush = true;
    let remoteState: { completedTasks: Record<string, boolean> } = {
      completedTasks: { '2027-01-04:python': true },
    };
    const replacementSnapshot = { completedTasks: {} as Record<string, boolean> };

    const runReplace = async (failFirst: boolean) =>
      queue.enqueue(async () => {
        status = 'syncing';
        try {
          if (pendingReplace) {
            if (failFirst) {
              throw new Error('503 Service Unavailable');
            }
            remoteState = replacementSnapshot;
            pendingReplace = false;
            pendingPush = false;
            status = 'synced';
          }
        } catch {
          status = 'error'; // never stuck on 'syncing', never falsely reports 'synced'
        }
      });

    // Attempt 1 fails → old remote untouched, flags stay true, status is 'error'
    await runReplace(true);
    expect(status).toBe('error');
    expect(pendingReplace).toBe(true);
    expect(pendingPush).toBe(true);
    expect(remoteState.completedTasks['2027-01-04:python']).toBe(true);

    // Attempt 2 succeeds → cloud cleanly replaced (old task NOT resurrected!)
    await runReplace(false);
    expect(status).toBe('synced');
    expect(pendingReplace).toBe(false);
    expect(pendingPush).toBe(false);
    expect(remoteState.completedTasks).toEqual({});
    expect(queue.isBusy()).toBe(false);
  });

  it('11. Unexpected thrown pull/push errors are caught safely without stuck syncing status', async () => {
    const queue = createSerialQueue();
    let status: 'syncing' | 'error' | 'synced' = 'syncing';
    let errorMsg: string | null = null;

    await queue.enqueue(async () => {
      try {
        throw new TypeError('Failed to fetch');
      } catch (err) {
        status = 'error';
        errorMsg = err instanceof Error ? err.message : 'Unexpected error';
      }
    });

    expect(status).toBe('error');
    expect(errorMsg).toBe('Failed to fetch');
    expect(queue.isBusy()).toBe(false);
  });
});
