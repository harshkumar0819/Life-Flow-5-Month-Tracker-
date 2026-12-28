/**
 * Serial async task queue ensuring sync operations execute strictly one at a time
 * in FIFO order — preventing concurrent pull/push races against Supabase.
 */
export function createSerialQueue() {
  let tail: Promise<void> = Promise.resolve();
  let activeCount = 0;

  return {
    enqueue<T>(task: () => Promise<T>): Promise<T> {
      activeCount += 1;
      const run = tail.then(task, task);
      tail = run.then(
        () => {
          activeCount = Math.max(0, activeCount - 1);
        },
        () => {
          activeCount = Math.max(0, activeCount - 1);
        }
      );
      return run;
    },
    isBusy(): boolean {
      return activeCount > 0;
    },
  };
}
