import { canJump, type Cue } from './cues';
import { renderWav } from './wav';

/** 'off' means the timer is running but the phone is not playing its track. */
export type SoundStatus = 'on' | 'off';

declare global {
  interface Navigator {
    /** Safari only. "playback" keeps the sound on when the ring switch is off. */
    audioSession?: { type: string };
  }
}

/** A seek can land a few tenths of a second off on Android, so correcting less than this adds error. */
const TOLERANCE_SECONDS = 0.3;
/** Safari reports a position up to 0.5 s too early for most of a second after a start or a seek. */
const SETTLE_MS = 1000;
/** Chrome can read right a second after a seek and then slip back, so one good reading proves little. */
const LANDED_MS = 3000;
const CHECK_MS = 5000;
const SILENT_START_MS = 1500;
const MAX_LEAD_SECONDS = 1;

/**
 * Plays the sounds of a whole run as one track and keeps it on the wall clock. `play` must run
 * inside a tap, or the browser may refuse the sound.
 */
export function createPlayer(onStatus: (status: SoundStatus) => void, onProgress: () => void) {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  const audio = new Audio();
  let loaded: { key: string; url: string; cues: Cue[]; end: number } | null = null;
  /** Wall-clock time of the track's zero, or null when the audio may be silent. */
  let origin: number | null = null;
  let status: SoundStatus = 'on';
  let nextCheck = 0;
  let nextResume = 0;
  let corrections = 0;
  /** How late this phone starts after a seek, so how far ahead to aim. Learned by halves, as landings vary. */
  let lead = 0;
  /** The lead given to the latest start or seek, until a check has measured how it landed. */
  let givenLead: number | null = null;
  let movedAt = 0;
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

  function load(cues: Cue[]) {
    const key = JSON.stringify(cues);
    if (loaded?.key === key) return;
    const url = URL.createObjectURL(renderWav(cues));
    audio.src = url;
    if (loaded) URL.revokeObjectURL(loaded.url);
    loaded = { key, url, cues, end: cues[cues.length - 1].at };
  }

  const elapsed = (since: number) => Math.max(0, (Date.now() - since) / 1000);

  function seekTo(position: number) {
    givenLead = loaded && canJump(loaded.cues, position, position + lead) ? lead : 0;
    movedAt = Date.now();
    audio.currentTime = position + givenLead;
  }

  function playFrom(since: number) {
    givenLead = 0;
    movedAt = Date.now();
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
    const target = Math.min(elapsed(origin), loaded.end);
    const drift = audio.currentTime - target;

    if (target === loaded.end) {
      if (!audio.paused && drift < -1) audio.currentTime = target;
      follow(null);
      return;
    }
    if (audio.paused) {
      playFrom(origin);
      return;
    }
    if (Math.abs(drift) <= TOLERANCE_SECONDS) {
      if (Date.now() - movedAt < LANDED_MS) {
        checkIn(SETTLE_MS);
        return;
      }
      givenLead = null;
      corrections = 0;
      checkIn(CHECK_MS);
      return;
    }
    if (givenLead !== null) {
      lead = Math.min(MAX_LEAD_SECONDS, Math.max(0, givenLead - drift / 2));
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
    play(cues: Cue[], startedAt: number) {
      follow(startedAt);
      // A play() that never settled leaves the element claiming to play, so start it afresh.
      if (status === 'off') audio.pause();
      try {
        load(cues);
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
