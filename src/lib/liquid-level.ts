import type { Position } from '@/domain/run';
import { pourAt } from '@/lib/pour';

type LivePosition = Exclude<Position, { phase: 'done' }>;

/**
 * How full the tank is, from 0 to 1, and which way it is being poured. It drains during a step and
 * refills while pouring. A running level is a second ahead, because the slide towards it takes until
 * the next update.
 */
export function liquidOf({ phase, entry, elapsed }: LivePosition) {
  const shown = Math.min(1, (elapsed + (phase === 'running' ? 1000 : 0)) / (entry.seconds * 1000));
  return entry.kind === 'step' ? { level: 1 - shown } : pourAt(shown, entry.pour);
}

export function motionOf({ phase, entry, elapsed }: LivePosition) {
  if (phase === 'paused') return 'still';
  return entry.kind === 'step' && elapsed < 1000 ? 'fill' : 'slide';
}
