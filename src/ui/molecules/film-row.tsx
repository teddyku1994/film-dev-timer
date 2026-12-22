import { chemistryLine, filmLabel, formatTime, stepCount, type Profile } from '@/domain/profile';
import { totalSeconds } from '@/domain/timeline';
import { Button } from '@/ui/atoms/button';

interface Props {
  profile: Profile;
  onOpen: () => void;
}

/** The chemistry of the first step that has any, which is normally the developer. */
const mainChemistry = (profile: Profile) => profile.steps.map(chemistryLine).find(Boolean);

export const FilmRow = ({ profile, onOpen }: Props) => (
  <Button
    variant="ghost"
    size={null}
    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.75 border-b px-row-inset py-4.5 text-start font-medium active:bg-card"
    onClick={onOpen}
  >
    <span className="text-item leading-[1.15] font-heading tracking-[-0.01em] wrap-anywhere">{filmLabel(profile)}</span>
    {profile.steps.length > 0 && (
      <span className="text-item font-heading tracking-[-0.01em]">{formatTime(totalSeconds(profile))}</span>
    )}
    <span className="wrap-anywhere text-muted-foreground">{mainChemistry(profile)}</span>
    <span className="col-start-2 text-end text-muted-foreground">
      {profile.steps.length > 0 ? stepCount(profile.steps) : 'No steps yet'}
    </span>
  </Button>
);
