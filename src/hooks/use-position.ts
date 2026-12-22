import { useLayoutEffect, useReducer } from 'react';

import { positionAt, type Position, type Run } from '@/domain/run';

/** The run's current position, refreshed each time the displayed second changes. */
export function usePosition(run: Run | null): Position | null {
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  useLayoutEffect(() => {
    if (run?.kind !== 'running') return;
    let timer: ReturnType<typeof setTimeout>;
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
  }, [run]);

  return run && positionAt(run, Date.now());
}
