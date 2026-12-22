import { cuesFor, type CueKind } from './audio/cues';
import { createPlayer, type SoundStatus } from './audio/player';
import { filmLabel, type Profile } from './domain/profile';
import { positionAt, positionTitle, reduce, settle, type Run, type RunAction } from './domain/run';
import { timelineOf, totalSeconds } from './domain/timeline';

interface SessionState {
  run: Run | null;
  sound: SoundStatus;
}

export type Session = ReturnType<typeof createSession>;

const soundsOf = (profile: Profile) => cuesFor(timelineOf(profile));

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

  function followRun(now: number) {
    const { run } = state;
    if (run?.kind === 'running') player.play(soundsOf(run.profile), run.startedAt);
    // Skipped past the last step, so the finish sound is due now.
    else if (run?.kind === 'done') player.play(soundsOf(run.profile), now - totalSeconds(run.profile) * 1000);
    else player.stop();
  }

  function dispatch(action: RunAction) {
    const now = Date.now();
    const before = state.run && settle(state.run, now);
    const run = reduce(before, action, now);
    if (run === state.run) return;
    save(run);
    setState({ run });
    if (run !== before) followRun(now);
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
    const title = position.phase === 'done' ? 'Finished' : positionTitle(run.profile, position);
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
    if (state.run && positionAt(state.run, Date.now()).phase === 'running') followRun(Date.now());
  }

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => {
      if (state.run?.kind === 'paused') dispatch({ type: 'resume' });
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
    /** Not for use during a run, whose sounds it replaces. Plays sounds a second apart. The short lead gives Bluetooth earphones time to wake up. */
    testSounds: (kinds: CueKind[]) =>
      player.play(
        kinds.map((kind, index) => ({ kind, at: index + 0.3 })),
        Date.now(),
      ),
    endSoundTest() {
      if (!state.run || positionAt(state.run, Date.now()).phase !== 'running') player.stop();
    },
  };
}
