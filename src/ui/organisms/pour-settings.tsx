import {
  DEFAULT_GAP_SECONDS,
  DEFAULT_POUR_OUT_SECONDS,
  GAP_RANGE,
  POUR_OUT_RANGE,
  type Profile,
  type SecondsRange,
} from '@/domain/profile';
import { Note } from '@/ui/atoms/note';
import { SettingRow } from '@/ui/molecules/setting-row';
import { SwitchField } from '@/ui/molecules/switch-field';
import { TimeField } from '@/ui/molecules/time-field';

interface SettingProps {
  name: string;
  timeLabel: string;
  seconds: number;
  usual: number;
  range: SecondsRange;
  onChange: (seconds: number) => void;
}

const Setting = ({ name, timeLabel, seconds, usual, range, onChange }: SettingProps) => (
  <>
    <SwitchField label={name} checked={seconds > 0} onChange={(checked) => onChange(checked ? usual : 0)} />
    {seconds > 0 && (
      <SettingRow>
        <span aria-hidden="true">{timeLabel}</span>
        <TimeField label={timeLabel} seconds={seconds} range={{ ...range, min: 1 }} by={5} onChange={onChange} />
      </SettingRow>
    )}
  </>
);

function explain(early: boolean, gap: boolean) {
  if (early && gap)
    return 'The chime to pour out comes before a step ends. The time between steps is then for pouring in.';
  if (early) return 'The chime to pour out comes before a step ends. The next step starts as you pour it in.';
  if (gap) return 'Pouring starts when a step ends, so the old chemical works a little longer than its time.';
  return 'Each step starts the moment the last one ends.';
}

interface Props {
  profile: Profile;
  onChange: (change: Pick<Partial<Profile>, 'gapSeconds' | 'pourOutSeconds'>) => void;
}

/** When to pour. Both parts are optional. */
export function PourSettings({ profile, onChange }: Props) {
  const { gapSeconds, pourOutSeconds = 0 } = profile;
  return (
    <div className="-mx-gutter mt-1.5 mb-4 border-y px-row-inset pt-1.5 pb-3.5">
      <Setting
        name="Pour out before a step ends"
        timeLabel="Start early by"
        seconds={pourOutSeconds}
        usual={DEFAULT_POUR_OUT_SECONDS}
        range={POUR_OUT_RANGE}
        onChange={(seconds) => onChange({ pourOutSeconds: seconds })}
      />
      <Setting
        name="Extra time between steps"
        timeLabel="Time to pour"
        seconds={gapSeconds}
        usual={DEFAULT_GAP_SECONDS}
        range={GAP_RANGE}
        onChange={(seconds) => onChange({ gapSeconds: seconds })}
      />
      <Note className="px-0 pt-1.5">{explain(pourOutSeconds > 0, gapSeconds > 0)}</Note>
    </div>
  );
}
