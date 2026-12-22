import { useRef, useState, type CSSProperties } from 'react';
import { formatTime, stepLabel, type Profile } from '../domain/profile';
import type { Position, RunAction } from '../domain/run';
import { entryTitle } from '../domain/timeline';
import type { Session } from '../session';
import { BigTime } from './BigTime';
import { ConfirmDialog } from './ConfirmDialog';
import { liquidOf } from './colours';

interface Props {
  session: Session;
  profile: Profile;
  position: Exclude<Position, { phase: 'done' }>;
  soundOff: boolean;
  onBack: () => void;
}

const ONE_TAP_MS = 500;

export const nextLine = (profile: Profile, next: number) =>
  next < profile.steps.length
    ? `Next: ${stepLabel(profile, next)}, ${formatTime(profile.steps[next].seconds)}`
    : 'This is the last step';

/**
 * How full the tank is, from 0 to 1. It drains during a step and refills while pouring. A running
 * level is a second ahead, because the slide towards it takes until the next update.
 */
function levelOf({ phase, entry, elapsed }: Props['position']) {
  const shown = Math.min(1, (elapsed + (phase === 'running' ? 1000 : 0)) / (entry.seconds * 1000));
  return entry.kind === 'step' ? 1 - shown : shown;
}

function motionOf({ phase, entry, elapsed }: Props['position']) {
  if (phase === 'paused') return 'still';
  return entry.kind === 'step' && elapsed < 1000 ? 'fill' : 'slide';
}

export function RunScreen({ session, profile, position, soundOff, onBack }: Props) {
  const [asking, setAsking] = useState<'stop' | 'start-over' | null>(null);
  const lastTap = useRef(Date.now());
  const { entry, interval } = position;
  const paused = position.phase === 'paused';
  const pouring = entry.kind === 'gap';

  /** Wet hands tap twice, and these controls appear under the button that starts a run. */
  const control = (type: Exclude<RunAction['type'], 'start'>) => () => {
    const now = Date.now();
    if (now - lastTap.current < ONE_TAP_MS) return;
    lastTap.current = now;
    session.dispatch({ type });
  };

  return (
    <main
      className="tank"
      style={{ '--liquid': liquidOf(pouring ? entry.next : entry.step) } as CSSProperties}
    >
      <div
        className={`liquid liquid-${motionOf(position)}`}
        style={{ transform: `translateY(${(1 - levelOf(position)) * 100}%)` }}
      >
        {interval?.kind === 'agitate' && <div className="waves" />}
      </div>
      {pouring && <div className="stream" />}
      <header className="tank-head">
        <button className="button button-quiet" onClick={onBack}>
          Films
        </button>
        <button className="button button-quiet" onClick={() => setAsking('start-over')}>
          Start over
        </button>
        <button className="button button-quiet" onClick={() => setAsking('stop')}>
          Stop
        </button>
      </header>
      {soundOff && (
        <button className="button button-ink sound-off" onClick={session.restoreSound}>
          Sound is off. Tap to turn it back on
        </button>
      )}

      <div className="tank-body">
        <p className="tank-state" role="status">
          {paused && 'Paused'}
        </p>
        {pouring ? (
          <h1 className="pour" aria-label={entryTitle(profile, entry)}>
            <span>Pour out {stepLabel(profile, entry.next - 1)}</span>
            <span>Pour in {stepLabel(profile, entry.next)}</span>
          </h1>
        ) : (
          <h1 className={interval && 'agitated'}>{stepLabel(profile, entry.step)}</h1>
        )}
        <BigTime seconds={Math.ceil(position.remaining / 1000)} />
        {interval && (
          <p className={`instruction instruction-${interval.kind}`}>
            <span role="status">{interval.kind === 'agitate' ? 'Agitate' : 'Rest'}</span>
            <span className="instruction-time">{formatTime(Math.ceil(interval.remaining / 1000))}</span>
          </p>
        )}
        <p className="tank-line numerals">{nextLine(profile, pouring ? entry.next : entry.step + 1)}</p>
      </div>

      <div className="tank-controls">
        <button className="button" onClick={control('restart-step')}>
          Restart step
        </button>
        <button className="button button-ink" onClick={control(paused ? 'resume' : 'pause')}>
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button className="button" onClick={control('skip')}>
          {pouring ? 'Start now' : 'Skip step'}
        </button>
      </div>

      {asking === 'stop' && (
        <ConfirmDialog
          title="Stop this run?"
          body="The timer and its sounds will end. You cannot pick this run up again."
          confirm="Stop run"
          cancel="Keep going"
          onConfirm={() => {
            session.dispatch({ type: 'stop' });
            onBack();
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking === 'start-over' && (
        <ConfirmDialog
          title="Start over?"
          body={`The timer goes back to the beginning and ${stepLabel(profile, 0)} starts at once.`}
          confirm="Start over"
          cancel="Keep going"
          onConfirm={() => {
            session.dispatch({ type: 'start-over' });
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </main>
  );
}
