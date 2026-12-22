import { useState } from 'react';

import { chemistryLine, filmLabel, formatTime, stepLabel, type Profile } from '@/domain/profile';
import { secondsLeft, type Position } from '@/domain/run';
import { entryTitle, pourLines } from '@/domain/timeline';
import { outPartOf, pourAt } from '@/lib/pour';
import { cn } from '@/lib/utils';
import type { Session } from '@/session';
import { BigTime } from '@/ui/atoms/big-time';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';
import { Instruction } from '@/ui/molecules/instruction';
import { Liquid } from '@/ui/organisms/liquid';
import { RunControls } from '@/ui/organisms/run-controls';
import { RunMenuSheet } from '@/ui/organisms/run-menu-sheet';
import { TopBar } from '@/ui/templates/screen';
import { Tank, TankBody, TankLine, TankTitle, TankTitleLines } from '@/ui/templates/tank';

interface Props {
  session: Session;
  profile: Profile;
  position: Exclude<Position, { phase: 'done' }>;
  soundOff: boolean;
  onBack: () => void;
}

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
  const { entry, interval } = position;
  const paused = position.phase === 'paused';
  const pouring = entry.kind === 'gap';
  const chemistry = chemistryLine(profile.steps[pouring ? entry.next : entry.step]);
  /** Skipping goes on to pouring in, not to the next step. */
  const isPourInNext = pouring && entry.pour === 'out' && profile.gapSeconds > 0;
  const next = pouring ? entry.next : entry.step + 1;
  const nextChemistry = next < profile.steps.length && chemistryLine(profile.steps[next]);

  return (
    <Tank>
      <Liquid
        {...liquidOf(position)}
        motion={motionOf(position)}
        isShaking={interval?.kind === 'agitate'}
        pourOutSeconds={
          pouring && entry.pour !== 'in' ? entry.seconds * outPartOf(entry.pour) - 1 : USUAL_RUNOFF_SECONDS
        }
      />
      <TopBar>
        <Button
          variant="ghost"
          size="icon"
          className="size-14"
          aria-label="Back to films. The timer keeps going"
          onClick={onBack}
        >
          <Icon name="down" />
        </Button>
        <p className="flex-1 truncate text-center font-semibold">{filmLabel(profile)}</p>
        <Button
          variant="ghost"
          size="icon"
          className="size-14"
          aria-label="Start over or stop"
          onClick={() => setIsMenuOpen(true)}
        >
          <Icon name="more" />
        </Button>
      </TopBar>
      {soundOff && (
        <Button variant="inverse" onClick={session.restoreSound}>
          <Icon name="sound" />
          Turn the sound back on
        </Button>
      )}

      <TankBody>
        <p className="text-status leading-[1.3] font-semibold" role="status">
          {paused ? 'Paused' : pouring ? 'Time to pour' : `Step ${entry.step + 1} of ${profile.steps.length}`}
        </p>
        {pouring ? (
          <TankTitleLines lines={pourLines(profile, entry)} label={entryTitle(profile, entry)} />
        ) : (
          <TankTitle className={cn(interval && '[@media(max-height:640px)]:line-clamp-1')}>
            {stepLabel(profile, entry.step)}
          </TankTitle>
        )}
        {chemistry && (
          <TankLine className="mt-1 [@media(max-height:640px)]:truncate [@media(max-height:640px)]:text-body">
            {chemistry}
          </TankLine>
        )}
        <BigTime time={formatTime(secondsLeft(position))} />
        {interval && <Instruction kind={interval.kind} seconds={secondsLeft(interval)} />}
        <p
          className={cn(
            'grid text-heading leading-[1.3] font-semibold wrap-anywhere [@media(max-height:640px)]:text-body',
            // Turning the sound back on matters more than what comes next.
            soundOff && '[@media(max-height:640px)]:hidden',
          )}
        >
          {nextLine(profile, next)}
          {!pouring && nextChemistry && <span className="[@media(max-height:640px)]:truncate">{nextChemistry}</span>}
        </p>
      </TankBody>

      <RunControls
        session={session}
        isPaused={paused}
        skipping={isPourInNext ? 'pour-out' : pouring ? 'pour' : 'step'}
      />

      {isMenuOpen && (
        <RunMenuSheet
          isPaused={paused}
          firstStep={stepLabel(profile, 0)}
          onStop={() => {
            session.dispatch({ type: 'stop' });
            onBack();
          }}
          onStartOver={() => {
            session.dispatch({ type: 'start-over' });
            setIsMenuOpen(false);
          }}
          onClose={() => setIsMenuOpen(false)}
        />
      )}
    </Tank>
  );
}
