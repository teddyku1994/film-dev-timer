import { useState, type CSSProperties } from 'react';
import { filmLabel, formatTime, stepLabel } from '../domain/profile';
import { backTarget, isReady, positionAt, type Position, type Run } from '../domain/run';
import type { Session } from '../session';
import { ConfirmDialog } from './ConfirmDialog';
import { liquidOf } from './colours';

interface Props {
  session: Session;
  run: Run;
  position: Position;
  soundOff: boolean;
  onBack: () => void;
}

/** Widths in Sofia Sans Extra Condensed at weight 800, less the blank edge of the outer digits. */
const DIGIT_EM = 0.46;
const COLON_AND_EDGES_EM = 0.145;

const DOUBLE_TAP_MS = 600;

/** How full the tank should look one second from now, which is when the next frame arrives. */
function levelOf(position: Position, seconds: number) {
  if (position.phase === 'running') return Math.max(0, position.remaining - 1000) / (seconds * 1000);
  if (position.phase === 'paused') return position.remaining / (seconds * 1000);
  return 0;
}

function nextLine(run: Run, step: number) {
  const next = run.profile.steps[step + 1];
  if (!next) return 'This is the last step';
  const line = `Next: ${stepLabel(run.profile, step + 1)}, ${formatTime(next.seconds)}`;
  return next.start === 'tap' ? `${line}, waits for your tap` : line;
}

export function RunScreen({ session, run, position, soundOff, onBack }: Props) {
  const [confirming, setConfirming] = useState(false);
  const { dispatch } = session;
  const film = filmLabel(run.profile);

  /** The controls appear under the Start button, so the second half of a double tap must not count. */
  function control(type: 'back' | 'pause' | 'resume' | 'skip') {
    const now = positionAt(run, Date.now());
    if (now.phase !== 'running' || now.elapsed >= DOUBLE_TAP_MS) dispatch({ type });
  }

  if (position.phase === 'done') {
    return (
      <main className="tank">
        <div className="tank-body">
          <h1>Finished</h1>
          <p className="tank-line">
            {film} has been through all its steps.
          </p>
        </div>
        <button
          className="button button-ink button-start"
          onClick={() => {
            dispatch({ type: 'stop' });
            onBack();
          }}
        >
          Back to films
        </button>
      </main>
    );
  }

  const step = run.profile.steps[position.step];
  const name = stepLabel(run.profile, position.step);
  const waiting = position.phase === 'waiting';
  const time = formatTime(waiting ? step.seconds : Math.ceil(position.remaining / 1000));
  const ready = isReady(run);
  const back = backTarget(run, Date.now());
  const motion = position.phase !== 'running' ? 'still' : position.elapsed < 1000 ? 'pour' : 'drain';

  return (
    <main
      className="tank"
      data-phase={position.phase}
      style={
        {
          '--liquid': liquidOf(position.step),
          '--time-em': (time.length - 1) * DIGIT_EM + COLON_AND_EDGES_EM,
        } as CSSProperties
      }
    >
      <div
        className={`liquid liquid-${motion}`}
        style={{ transform: `scaleY(${levelOf(position, step.seconds)})` }}
      />
      <header className="tank-head">
        <button className="button button-quiet" onClick={onBack}>
          Films
        </button>
        <p className="tank-film">{film}</p>
        {!ready && (
          <button className="button button-quiet" onClick={() => setConfirming(true)}>
            Stop
          </button>
        )}
      </header>
      {soundOff && (
        <button className="button button-ink sound-off" onClick={session.restoreSound}>
          Sound is off. Tap to turn it back on
        </button>
      )}

      <div className="tank-body">
        <p className="tank-state" role="status">
          {position.phase === 'paused' && 'Paused'}
          {waiting && !ready && 'Waiting for you'}
        </p>
        <h1>{name}</h1>
        <p className="time" role="timer">
          <span>{time}</span>
        </p>
        <p className="tank-line numerals">{nextLine(run, position.step)}</p>
      </div>

      {waiting ? (
        <>
          {ready ? (
            <button className="button button-wide" onClick={session.testSounds}>
              Test sounds
            </button>
          ) : (
            <button className="button button-wide" onClick={() => dispatch({ type: 'back' })}>
              Previous step
            </button>
          )}
          <button className="button button-ink button-start" onClick={() => dispatch({ type: 'start' })}>
            Start {name}
          </button>
        </>
      ) : (
        <div className="tank-controls">
          <button className="button" onClick={() => control('back')}>
            {back === position.step ? 'Restart step' : 'Previous step'}
          </button>
          <button
            className="button button-ink"
            onClick={() => control(position.phase === 'paused' ? 'resume' : 'pause')}
          >
            {position.phase === 'paused' ? 'Resume' : 'Pause'}
          </button>
          <button className="button" onClick={() => control('skip')}>
            Skip step
          </button>
        </div>
      )}

      {confirming && (
        <ConfirmDialog
          title="Stop this run?"
          body="The timer and its sounds will end. You cannot pick this run up again."
          confirm="Stop run"
          cancel="Keep going"
          onConfirm={() => {
            dispatch({ type: 'stop' });
            onBack();
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </main>
  );
}
