import { createPlayer, type SoundStatus } from './audio/player';
import { filmLabel, stepLabel, totalSeconds } from './domain/profile';
import { isReady, positionAt, reduce, segmentsOf, settle, type Run, type RunAction } from './domain/run';

interface SessionState {
  run: Run | null;
  sound: SoundStatus;
}

export type Session = ReturnType<typeof createSession>;

/** A six second step, so the test sounds exactly like a real one. */
const SOUND_TEST = { steps: [{ seconds: 6 }], end: 'finished' as const };

/** Owns the live run and applies each action to the sound inside the same tap. */
export function createSession(saved: Run | null, save: (run: Run | null) => void) {
  let state: SessionState = { run: saved && settle(saved, Date.now()), sound: 'on' };
  let announced = '';
  const listeners = new Set<() => void>();

  function setState(change: Partial<SessionState>) {
    state = { ...state, ...change };
    announce();
    listeners.forEach((listener) => listener());
  }

  const player = createPlayer((sound) => setState({ sound }), announce);

  const playSegment = (run: Extract<Run, { kind: 'running' }>) =>
    player.play(segmentsOf(run.profile.steps)[run.segment], run.startedAt);

  function followRun(before: Run | null, now: number) {
    const { run } = state;
    if (run?.kind === 'running') {
      playSegment(run);
      return;
    }
    const wasTiming = before?.kind === 'running' || before?.kind === 'paused';
    if (run && run.kind !== 'paused' && !isReady(run) && wasTiming) {
      // Skipped past the end of the segment, so its end cue is due now.
      const skipped = segmentsOf(before.profile.steps)[before.segment];
      player.play(skipped, now - totalSeconds(skipped.steps) * 1000);
      return;
    }
    player.stop();
  }

  function dispatch(action: RunAction) {
    const now = Date.now();
    const before = state.run && settle(state.run, now);
    const run = reduce(before, action, now);
    if (run === state.run) return;
    save(run);
    setState({ run });
    if (run !== before) followRun(before, now);
  }

  /** Tells the lock screen and the earphone buttons what is happening. */
  function announce() {
    if (!('mediaSession' in navigator)) return;
    const { run, sound } = state;
    if (!run) {
      announced = '';
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
      return;
    }
    const position = positionAt(run, Date.now());
    const step = position.phase === 'done' ? 'Finished' : stepLabel(run.profile, position.step);
    const title = position.phase === 'waiting' ? `Waiting for you: ${step}` : step;
    const artist = filmLabel(run.profile);
    // While the sound is off, "paused" makes the earphone button send play, which brings it back.
    const playbackState = position.phase === 'running' && sound === 'on' ? 'playing' : 'paused';
    const next = JSON.stringify([title, artist, playbackState]);
    if (next === announced) return;
    announced = next;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist,
      artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
    navigator.mediaSession.playbackState = playbackState;
  }

  function restoreSound() {
    const { run } = state;
    if (run?.kind === 'running' && positionAt(run, Date.now()).phase === 'running') playSegment(run);
  }

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => {
      const { run } = state;
      if (!run || isReady(run)) return;
      const { phase } = positionAt(run, Date.now());
      if (phase === 'waiting') dispatch({ type: 'start' });
      else if (phase === 'paused') dispatch({ type: 'resume' });
      else restoreSound();
    });
    navigator.mediaSession.setActionHandler('pause', () => dispatch({ type: 'pause' }));
    navigator.mediaSession.setActionHandler('nexttrack', () => dispatch({ type: 'skip' }));
  }
  restoreSound();
  announce();

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    dispatch,
    restoreSound,
    testSounds: () => player.play(SOUND_TEST, Date.now()),
  };
}
