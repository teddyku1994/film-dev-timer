import { totalSeconds } from '../domain/profile';
import { canJump, cuesFor, type Cue } from './cues';
import { renderWav } from './wav';

/** 'off' means the timer is running but the phone is not playing its track. */
export type SoundStatus = 'on' | 'off';

type Track = Parameters<typeof cuesFor>[0];

declare global {
  interface Navigator {
    /** Safari only. "playback" keeps the sound on when the ring switch is off. */
    audioSession?: { type: string };
  }
}

const TOLERANCE_SECONDS = 0.15;
/** Safari reports a position up to 0.5 s too early for most of a second after a start or a seek. */
const SETTLE_MS = 1000;
const CHECK_MS = 5000;
const SILENT_START_MS = 1500;
const MAX_LEAD_SECONDS = 1;

/**
 * Plays one track per segment and keeps it on the wall clock. `play` must run inside a tap, or the
 * browser may refuse the sound.
 */
export function createPlayer(onStatus: (status: SoundStatus) => void, onProgress: () => void) {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  const audio = new Audio();
  let loaded: { key: string; url: string; cues: Cue[]; seconds: number } | null = null;
  /** Wall-clock time of the track's zero, or null when the audio may be silent. */
  let origin: number | null = null;
  let status: SoundStatus = 'on';
  let nextCheck = 0;
  let nextResume = 0;
  let corrections = 0;
  /** How late this phone starts after a seek, so how far ahead to aim. */
  let lead = 0;
  /** The lead given to the latest start or seek, until a check has measured how it landed. */
  let givenLead: number | null = null;
  let checkTimer: ReturnType<typeof setTimeout>;
  let silenceTimer: ReturnType<typeof setTimeout>;

  function setStatus(next: SoundStatus) {
    if (next === status) return;
    status = next;
    onStatus(next);
  }

  function follow(next: number | null) {
    origin = next;
    corrections = 0;
    clearTimeout(checkTimer);
    clearTimeout(silenceTimer);
    if (next === null) setStatus('on');
  }

  function checkIn(ms: number) {
    nextCheck = Date.now() + ms;
    clearTimeout(checkTimer);
    checkTimer = setTimeout(check, ms);
  }

  function load(track: Track) {
    const key = JSON.stringify([track.steps.map((step) => step.seconds), track.end]);
    if (loaded?.key === key) return;
    const cues = cuesFor(track);
    const url = URL.createObjectURL(new Blob([renderWav(cues)], { type: 'audio/wav' }));
    audio.src = url;
    if (loaded) URL.revokeObjectURL(loaded.url);
    loaded = { key, url, cues, seconds: totalSeconds(track.steps) };
  }

  const elapsed = (since: number) => Math.max(0, (Date.now() - since) / 1000);

  function seekTo(position: number) {
    givenLead = loaded && canJump(loaded.cues, position, position + lead) ? lead : 0;
    audio.currentTime = position + givenLead;
  }

  function playFrom(since: number) {
    givenLead = 0;
    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) seekTo(elapsed(since));
    checkIn(audio.paused ? CHECK_MS : SETTLE_MS);
    if (!audio.paused) return;
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => setStatus('off'), SILENT_START_MS);
    audio.play().catch(() => {
      if (origin !== null && audio.paused) setStatus('off');
    });
  }

  function check() {
    if (origin === null || !loaded || Date.now() < nextCheck) return;
    const target = Math.min(elapsed(origin), loaded.seconds);
    const drift = audio.currentTime - target;

    if (target === loaded.seconds) {
      if (!audio.paused && drift < -1) audio.currentTime = target;
      follow(null);
      return;
    }
    if (audio.paused) {
      playFrom(origin);
      return;
    }
    if (Math.abs(drift) <= TOLERANCE_SECONDS) {
      givenLead = null;
      corrections = 0;
      checkIn(CHECK_MS);
      return;
    }
    if (givenLead !== null) {
      lead = Math.min(MAX_LEAD_SECONDS, Math.max(0, givenLead - drift));
      givenLead = null;
    }
    if (!canJump(loaded.cues, audio.currentTime, target + lead)) {
      checkIn(50);
      return;
    }
    seekTo(target);
    corrections++;
    checkIn(corrections % 3 === 0 ? CHECK_MS : SETTLE_MS);
  }

  audio.addEventListener('loadedmetadata', () => {
    if (origin !== null && elapsed(origin) > 1) seekTo(elapsed(origin));
  });
  audio.addEventListener('playing', () => {
    clearTimeout(silenceTimer);
    setStatus('on');
    // Chrome also fires this after each correcting seek, which has set its own check.
    if (corrections === 0) checkIn(SETTLE_MS);
  });
  audio.addEventListener('pause', () => {
    if (origin === null || !audio.paused || audio.ended) return;
    if (Date.now() < nextResume) {
      setStatus('off');
      return;
    }
    nextResume = Date.now() + CHECK_MS;
    nextCheck = 0;
    check();
  });
  audio.addEventListener('ended', () => follow(null));
  // timeupdate keeps firing on a locked phone, where the check timer may be slowed down.
  audio.addEventListener('timeupdate', () => {
    check();
    onProgress();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    nextCheck = 0;
    check();
  });

  return {
    play(track: Track, startedAt: number) {
      follow(startedAt);
      // A play() that never settled leaves the element claiming to play, so start it afresh.
      if (status === 'off') audio.pause();
      try {
        load(track);
      } catch {
        // A very long track can be more memory than the phone will give.
        follow(null);
        setStatus('off');
        return;
      }
      playFrom(startedAt);
    },
    stop() {
      follow(null);
      audio.pause();
    },
  };
}
