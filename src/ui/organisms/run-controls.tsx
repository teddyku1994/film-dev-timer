import { useLayoutEffect, useRef } from 'react';

import type { RunAction } from '@/domain/run';
import type { Session } from '@/session';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';

const ONE_TAP_MS = 500;

/** Skip, named for what it cuts short. */
const SKIPS = {
  step: { text: 'Skip', label: 'Skip step' },
  'pour-out': { text: 'Skip', label: 'Skip to pouring in' },
  pour: { text: 'Start now', label: 'Start now' },
};

interface Props {
  session: Session;
  isPaused: boolean;
  /** `pour-out` is followed by pouring in, and `pour` by the next step. */
  skipping: keyof typeof SKIPS;
}

const SIDE =
  'grid min-h-23 place-content-center justify-items-center gap-1 px-1.5 text-control leading-[1.1] [@media(max-height:640px)]:min-h-18';

/** No panel behind the buttons, so the liquid can be seen draining to the end. */
export function RunControls({ session, isPaused, skipping }: Props) {
  const lastTap = useRef(0);

  useLayoutEffect(() => {
    lastTap.current = Date.now();
  }, []);

  /** Wet hands tap twice, and these controls appear under the button that starts a run. */
  const control = (type: Exclude<RunAction['type'], 'start'>) => () => {
    const now = Date.now();
    if (now - lastTap.current < ONE_TAP_MS) return;
    lastTap.current = now;
    session.dispatch({ type });
  };

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <Button variant="plain" size={null} className={SIDE} aria-label="Restart step" onClick={control('restart-step')}>
        <Icon name="restart" className="w-7" />
        Restart
      </Button>
      <Button
        variant="inverse"
        size={null}
        className="grid size-26 place-content-center rounded-full [@media(max-height:640px)]:size-20"
        aria-label={isPaused ? 'Resume' : 'Pause'}
        onClick={control(isPaused ? 'resume' : 'pause')}
      >
        <Icon name={isPaused ? 'play' : 'pause'} className="w-11 stroke-[3.2]" />
      </Button>
      <Button variant="plain" size={null} className={SIDE} aria-label={SKIPS[skipping].label} onClick={control('skip')}>
        <Icon name="skip" className="w-7" />
        {SKIPS[skipping].text}
      </Button>
    </div>
  );
}
