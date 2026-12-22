import { stopsLabel } from '@/domain/pushPull';
import { RadioChip, RadioGroup } from '@/ui/atoms/radio-group';

interface Props {
  choices: number[];
  stops: number;
  onChange: (stops: number) => void;
}

/** Picks one of the pushes and pulls that a film has times for. */
export const StopPicker = ({ choices, stops, onChange }: Props) => (
  <RadioGroup
    className="px-1 pt-3 pb-4"
    aria-label="Push or pull"
    value={String(stops)}
    onValueChange={(value) => onChange(Number(value))}
  >
    {choices.map((choice) => (
      <RadioChip key={choice} value={String(choice)}>
        {stopsLabel(choice)}
      </RadioChip>
    ))}
  </RadioGroup>
);
