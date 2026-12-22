import { useRef, useState } from 'react';

import { chemistryLine, filmLabel, formatTime, stepLabel, type Profile } from '@/domain/profile';
import { secondsLeft, type Position, type RunAction } from '@/domain/run';
import { entryTitle, pourLines } from '@/domain/timeline';
import { outPartOf, pourAt } from '@/lib/pour';
import type { Session } from '@/session';
import { BigTime } from '@/ui/atoms/big-time';
import { Icon } from '@/ui/atoms/icon';
import { Sheet } from '@/ui/molecules/sheet';
import { Liquid } from '@/ui/organisms/liquid';

interface Props {
  session: Session;
  profile: Profile;
  position: Exclude<Position, { phase: 'done' }>;
  soundOff: boolean;
  onBack: () => void;
}

const ONE_TAP_MS = 500;
/** Outside a pour, this lets the drips of one that was skipped clear in about a second. */
const USUAL_RUNOFF_SECONDS = 4;

const nextLine = (profile: Profile, next: number) =>
  next < profile.steps.length
    ? `Next: ${stepLabel(profile, next)}, ${formatTime(profile.steps[next].seconds)}`
    : 'This is the last step';

/**
 * How full the tank is, from 0 to 1, and which way it is being poured. It drains during a step and
 * refills while pouring. A running level is a second ahead, because the slide towards it takes until
 * the next update.
 */
function liquidOf({ phase, entry, elapsed }: Props['position']) {
  const shown = Math.min(1, (elapsed + (phase === 'running' ? 1000 : 0)) / (entry.seconds * 1000));
  return entry.kind === 'step' ? { level: 1 - shown } : pourAt(shown, entry.pour);
}

function motionOf({ phase, entry, elapsed }: Props['position']) {
  if (phase === 'paused') return 'still';
  return entry.kind === 'step' && elapsed < 1000 ? 'fill' : 'slide';
}

export function RunScreen({ session, profile, position, soundOff, onBack }: Props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const lastTap = useRef(Date.now());
  const { entry, interval } = position;
  const paused = position.phase === 'paused';
  const pouring = entry.kind === 'gap';
  const chemistry = chemistryLine(profile.steps[pouring ? entry.next : entry.step]);
  /** Skipping goes on to pouring in, not to the next step. */
  const isPourInNext = pouring && entry.pour === 'out' && profile.gapSeconds > 0;
  const next = pouring ? entry.next : entry.step + 1;
  const nextChemistry = next < profile.steps.length && chemistryLine(profile.steps[next]);

  /** Wet hands tap twice, and these controls appear under the button that starts a run. */
  const control = (type: Exclude<RunAction['type'], 'start'>) => () => {
    const now = Date.now();
    if (now - lastTap.current < ONE_TAP_MS) return;
    lastTap.current = now;
    session.dispatch({ type });
  };

  return (
    <main className="tank">
      <Liquid
        {...liquidOf(position)}
        motion={motionOf(position)}
        isShaking={interval?.kind === 'agitate'}
        pourOutSeconds={
          pouring && entry.pour !== 'in' ? entry.seconds * outPartOf(entry.pour) - 1 : USUAL_RUNOFF_SECONDS
        }
      />
      <header className="top-bar">
        <button className="icon-button" aria-label="Back to films. The timer keeps going" onClick={onBack}>
          <Icon name="down" />
        </button>
        <p className="tank-film">{filmLabel(profile)}</p>
        <button className="icon-button" aria-label="Start over or stop" onClick={() => setIsMenuOpen(true)}>
          <Icon name="more" />
        </button>
      </header>
      {soundOff && (
        <button className="button button-ink" onClick={session.restoreSound}>
          <Icon name="sound" />
          Turn the sound back on
        </button>
      )}

      <div className="tank-body">
        <p className="tank-state" role="status">
          {paused ? 'Paused' : pouring ? 'Time to pour' : `Step ${entry.step + 1} of ${profile.steps.length}`}
        </p>
        {pouring ? (
          <h1 className="pour" aria-label={entryTitle(profile, entry)}>
            {pourLines(profile, entry).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
        ) : (
          <h1 className={interval && 'agitated'}>{stepLabel(profile, entry.step)}</h1>
        )}
        {chemistry && <p className="tank-chemistry">{chemistry}</p>}
        <BigTime seconds={secondsLeft(position)} />
        {interval && (
          <p className={`instruction instruction-${interval.kind}`}>
            <span role="status">{interval.kind === 'agitate' ? 'Agitate' : 'Rest'}</span>
            <span className="instruction-time">{formatTime(secondsLeft(interval))}</span>
          </p>
        )}
        <p className="tank-next">
          {nextLine(profile, next)}
          {!pouring && nextChemistry && <span>{nextChemistry}</span>}
        </p>
      </div>

      <div className="tank-controls">
        <button className="control" aria-label="Restart step" onClick={control('restart-step')}>
          <Icon name="restart" />
          Restart
        </button>
        <button
          className="control control-main"
          aria-label={paused ? 'Resume' : 'Pause'}
          onClick={control(paused ? 'resume' : 'pause')}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
        <button
          className="control"
          aria-label={isPourInNext ? 'Skip to pouring in' : pouring ? 'Start now' : 'Skip step'}
          onClick={control('skip')}
        >
          <Icon name="skip" />
          {pouring && !isPourInNext ? 'Start now' : 'Skip'}
        </button>
      </div>

      {isMenuOpen && (
        <Sheet title="End this run?" isQuestion onClose={() => setIsMenuOpen(false)}>
          <p>{!paused && 'The timer keeps going until you choose. '}An ended run cannot be picked up again.</p>
          <div className="choices">
            <button
              className="button button-ink"
              onClick={() => {
                session.dispatch({ type: 'stop' });
                onBack();
              }}
            >
              Stop the timer
            </button>
            <button
              className="button"
              onClick={() => {
                session.dispatch({ type: 'start-over' });
                setIsMenuOpen(false);
              }}
            >
              Start over with {stepLabel(profile, 0)}
            </button>
            <button className="button" onClick={() => setIsMenuOpen(false)}>
              Keep going
            </button>
          </div>
        </Sheet>
      )}
    </main>
  );
}
