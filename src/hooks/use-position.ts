import { useCallback, useState, useSyncExternalStore } from 'react';

import { positionAt, type Position, type Run } from '@/domain/run';

/** Reads the clock again only for another run or another second, as React compares one reading with the next. */
function createReader() {
  let last: { run: Run | null; second: number; position: Position | null } | undefined;
  return (run: Run | null) => {
    const now = Date.now();
    const second = run?.kind === 'running' ? Math.floor((now - run.startedAt) / 1000) : 0;
    if (last?.run !== run || last.second !== second) last = { run, second, position: run && positionAt(run, now) };
    return last.position;
  };
}

/** The run's current position, refreshed each time the displayed second changes. */
export function usePosition(run: Run | null): Position | null {
  const [read] = useState(createReader);

  const subscribe = useCallback(
    (refresh: () => void) => {
      let timer: ReturnType<typeof setTimeout>;
      if (run?.kind !== 'running') return () => {};
      const schedule = () => {
        const now = Date.now();
        if (positionAt(run, now).phase !== 'running') return;
        timer = setTimeout(tick, 1000 - ((now - run.startedAt) % 1000));
      };
      const tick = () => {
        clearTimeout(timer);
        refresh();
        schedule();
      };
      schedule();
      document.addEventListener('visibilitychange', tick);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', tick);
      };
    },
    [run],
  );

  return useSyncExternalStore(subscribe, () => read(run));
}
