import { TEMPERATURE_RANGE } from '@/domain/profile';
import { useNumberField } from '@/hooks/use-number-field';
import { FieldHint } from '@/ui/atoms/field-hint';
import { Input } from '@/ui/atoms/input';
import { LineField } from '@/ui/molecules/line-field';

interface Props {
  value: number | null;
  onChange: (value: number | null) => void;
}

/** A number to type, with its unit fixed beside it. */
export function TemperatureField({ value, onChange }: Props) {
  const { input, hint } = useNumberField(value, TEMPERATURE_RANGE, onChange);
  return (
    <LineField>
      Temperature
      <span className="flex items-center gap-2">
        <Input
          {...input}
          variant="filled"
          className="w-18"
          aria-label="Temperature in degrees Celsius"
          placeholder="20"
        />
        <span className="text-field font-semibold text-foreground" aria-hidden="true">
          °C
        </span>
      </span>
      {hint && (
        <FieldHint className="pt-1.5 pb-2.5" id={hint.id}>
          {hint.text}
        </FieldHint>
      )}
    </LineField>
  );
}
