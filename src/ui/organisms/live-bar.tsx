import { filmLabel, formatTime } from '@/domain/profile';
import { secondsLeft, type Position, type Run } from '@/domain/run';
import { entryTitle } from '@/domain/timeline';
import { liquidOf, motionOf } from '@/lib/liquid-level';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';
import { Liquid } from '@/ui/organisms/liquid';

export interface Live {
  run: Run;
  position: Position;
}

interface Props {
  live: Live;
  onOpen: () => void;
  onStop: () => void;
}

/** Only a pour runs off the glass, and the bar shows none, so this has no visible effect. */
const RUNOFF_SECONDS = 4;

function liveSummary({ run, position }: Live) {
  if (position.phase === 'done') return 'Finished';
  const time = formatTime(secondsLeft(position));
  const title = entryTitle(run.profile, position.entry);
  return position.phase === 'paused' ? `${title}, paused at ${time}` : `${title}, ${time} left`;
}

/** A slice of the tank. Once finished it is empty, as the tank is when the last step ends. */
export const LiveBar = ({ live, onOpen, onStop }: Props) => (
  <div className="flex w-full items-center gap-2.5">
    <Button
      variant="plain"
      size={null}
      data-flood-from
      className="relative isolate flex min-h-17 min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-button bg-secondary px-5.5 py-3 text-start font-medium"
      onClick={onOpen}
    >
      {live.position.phase !== 'done' && (
        <Liquid
          size="bar"
          level={liquidOf(live.position).level}
          motion={motionOf(live.position)}
          isShaking={live.position.interval?.kind === 'agitate'}
          pourOutSeconds={RUNOFF_SECONDS}
        />
      )}
      <span className="grid min-w-0 flex-1">
        <span className="truncate text-note">{filmLabel(live.run.profile)}</span>
        <span className="text-field leading-[1.2] font-heading wrap-anywhere">{liveSummary(live)}</span>
      </span>
      <span className="font-label">Open</span>
    </Button>
    {live.position.phase !== 'done' && (
      <Button
        variant="subtle"
        size="icon"
        className="size-17 bg-secondary text-foreground"
        aria-label="Stop the timer"
        onClick={onStop}
      >
        <Icon name="stop" />
      </Button>
    )}
  </div>
);
