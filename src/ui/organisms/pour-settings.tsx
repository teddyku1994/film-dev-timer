import {
  DEFAULT_GAP_SECONDS,
  DEFAULT_POUR_OUT_SECONDS,
  GAP_RANGE,
  POUR_OUT_RANGE,
  type Profile,
  type SecondsRange,
} from '@/domain/profile';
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
    <label className="switch">
      <span>{name}</span>
      <input
        type="checkbox"
        role="switch"
        checked={seconds > 0}
        onChange={(event) => onChange(event.target.checked ? usual : 0)}
      />
    </label>
    {seconds > 0 && (
      <div className="time-row">
        <span aria-hidden="true">{timeLabel}</span>
        <TimeField label={timeLabel} seconds={seconds} range={{ ...range, min: 1 }} by={5} onChange={onChange} />
      </div>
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
    <div className="pour-settings">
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
      <p className="note">{explain(pourOutSeconds > 0, gapSeconds > 0)}</p>
    </div>
  );
}
