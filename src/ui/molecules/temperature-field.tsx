import { TEMPERATURE_RANGE } from '@/domain/profile';
import { useNumberField } from '@/hooks/use-number-field';

interface Props {
  value: number | null;
  onChange: (value: number | null) => void;
}

/** A number to type, with its unit fixed beside it. */
export function TemperatureField({ value, onChange }: Props) {
  const { input, hint } = useNumberField(value, TEMPERATURE_RANGE, onChange);
  return (
    <label className="line-field">
      Temperature
      <span className="with-unit">
        <input {...input} aria-label="Temperature in degrees Celsius" placeholder="20" />
        <span className="unit" aria-hidden="true">
          °C
        </span>
      </span>
      {hint && (
        <span className="field-hint" id={hint.id}>
          {hint.text}
        </span>
      )}
    </label>
  );
}
